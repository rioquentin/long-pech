import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

export type ResolveOrderPreparationInput = {
  order_id: string
  /**
   * Where the order must be: not prepared yet, or prepared for pickup and
   * waiting for the customer.
   */
  expect: "to_prepare" | "awaiting_pickup"
}

export type OrderPreparation = {
  order_id: string
  /** Every line of the order, in full: an order is prepared in one go. */
  items: { id: string; quantity: number }[]
  /** The fulfillment waiting for pickup, when `expect` is awaiting_pickup. */
  fulfillment_id: string | null
}

/**
 * Reads an order and checks it is at the expected point of its preparation,
 * so a double click or a stale admin page cannot ship an order twice.
 */
export const resolveOrderPreparationStep = createStep(
  "resolve-order-preparation",
  async (input: ResolveOrderPreparationInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "status",
        "items.id",
        "items.quantity",
        "fulfillments.id",
        "fulfillments.canceled_at",
        "fulfillments.delivered_at",
      ],
      filters: { id: input.order_id },
    })
    const order = data[0]
    if (!order) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Commande ${input.order_id} introuvable.`,
      )
    }
    if (order.status === "canceled") {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `La commande n° ${order.display_id} est annulée.`,
      )
    }

    const active = (order.fulfillments ?? []).filter(
      (fulfillment) => fulfillment && !fulfillment.canceled_at,
    )
    const waiting = active.find((fulfillment) => !fulfillment?.delivered_at)

    if (input.expect === "to_prepare" && active.length > 0) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `La commande n° ${order.display_id} est déjà préparée.`,
      )
    }
    if (input.expect === "awaiting_pickup" && !waiting) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `La commande n° ${order.display_id} n'attend pas de retrait.`,
      )
    }

    const preparation: OrderPreparation = {
      order_id: order.id,
      items: (order.items ?? []).flatMap((item) =>
        item ? [{ id: item.id, quantity: Number(item.quantity) }] : [],
      ),
      fulfillment_id: waiting?.id ?? null,
    }
    return new StepResponse(preparation)
  },
)
