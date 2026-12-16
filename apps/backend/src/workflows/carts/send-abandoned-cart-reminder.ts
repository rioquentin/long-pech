import { sendNotificationsStep } from "@medusajs/medusa/core-flows"
import type { ICartModuleService } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
} from "@medusajs/framework/workflows-sdk"

import { abandonedCartEmail } from "../../emails/carts"
import { DOMAIN_CONTACT } from "../../lib/domain"
import { storefrontUrl } from "../../lib/urls"
import type { EmailNotification } from "../notifications/types"

/** Cart metadata key: when the reminder went (or why it was skipped). */
export const REMINDER_METADATA_KEY = "abandoned_cart_reminder"

type Input = { cart_id: string }

type Prepared = {
  cart_id: string
  metadata: Record<string, unknown>
  /** Empty when no e-mail is due (paid since, emptied, already reminded). */
  emails: EmailNotification[]
  outcome: "sent" | "ordered" | "empty" | "already"
}

/**
 * Loads the cart and decides: one reminder per cart, never if it is complete,
 * empty, or if the same address has ordered since the cart was started.
 */
const prepareAbandonedCartReminderStep = createStep(
  "prepare-abandoned-cart-reminder",
  async ({ cart_id }: Input, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "cart",
      fields: [
        "id",
        "email",
        "created_at",
        "completed_at",
        "metadata",
        "shipping_address.first_name",
        "items.product_title",
        "items.variant_title",
        "items.quantity",
      ],
      filters: { id: cart_id },
    })
    const cart = data[0]
    const metadata = (cart?.metadata ?? {}) as Record<string, unknown>
    const items = (cart?.items ?? []).flatMap((item) =>
      item
        ? [
            {
              title: item.product_title ?? "",
              detail: item.variant_title ?? null,
              quantity: Number(item.quantity),
            },
          ]
        : [],
    )
    const skip = (outcome: Prepared["outcome"]): Prepared => ({
      cart_id,
      metadata,
      emails: [],
      outcome,
    })

    if (!cart || metadata[REMINDER_METADATA_KEY]) {
      return new StepResponse(skip("already"))
    }
    if (cart.completed_at || !cart.email || !items.length) {
      return new StepResponse(skip("empty"))
    }
    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["id"],
      filters: {
        email: cart.email,
        created_at: { $gt: new Date(cart.created_at) },
      },
    })
    if (orders.length) {
      return new StepResponse(skip("ordered"))
    }

    const content = abandonedCartEmail({
      first_name: cart.shipping_address?.first_name || null,
      items,
      cart_url: `${storefrontUrl()}/fr/cart/recover/${cart.id}`,
    })
    return new StepResponse<Prepared>({
      cart_id,
      metadata,
      outcome: "sent",
      emails: [
        {
          to: cart.email,
          channel: "email",
          template: "abandoned-cart",
          content,
          provider_data: { reply_to: DOMAIN_CONTACT.email },
          trigger_type: "cart.abandoned",
          resource_type: "cart",
          resource_id: cart.id,
          idempotency_key: `abandoned-cart-${cart.id}`,
        },
      ],
    })
  },
)

/** Notes the outcome on the cart, so the job never looks at it again. */
const markCartRemindedStep = createStep(
  "mark-cart-reminded",
  async (
    input: {
      cart_id: string
      metadata: Record<string, unknown>
      value: string
    },
    { container },
  ) => {
    const carts: ICartModuleService = container.resolve(Modules.CART)
    await carts.updateCarts(input.cart_id, {
      metadata: { ...input.metadata, [REMINDER_METADATA_KEY]: input.value },
    })
    return new StepResponse(undefined, input)
  },
  async (input, { container }) => {
    if (!input) {
      return
    }
    const carts: ICartModuleService = container.resolve(Modules.CART)
    await carts.updateCarts(input.cart_id, { metadata: input.metadata })
  },
)

/** The single reminder e-mail of a cart left before payment. */
export const sendAbandonedCartReminderWorkflow = createWorkflow(
  "send-abandoned-cart-reminder",
  (input: Input) => {
    const prepared = prepareAbandonedCartReminderStep(input)

    when(prepared, (p) => p.emails.length > 0).then(() => {
      sendNotificationsStep(prepared.emails)
    })

    const mark = transform({ prepared }, ({ prepared }) => ({
      cart_id: prepared.cart_id,
      metadata: prepared.metadata,
      value:
        prepared.outcome === "sent"
          ? new Date().toISOString()
          : `skipped:${prepared.outcome}`,
    }))
    when(prepared, (p) => p.outcome !== "already").then(() => {
      markCartRemindedStep(mark)
    })
  },
)
