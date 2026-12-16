import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  FulfillmentWorkflowEvents,
  MedusaError,
  OrderWorkflowEvents,
} from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import {
  newOrderEmail,
  orderCanceledEmail,
  orderConfirmationEmail,
  orderReadyForPickupEmail,
  orderShippedEmail,
  orderTransferEmail,
  type OrderEmailData,
} from "../../../emails/orders"
import { DOMAIN_CONTACT } from "../../../lib/domain"
import { adminUrl, storefrontUrl } from "../../../lib/urls"
import { cartonPlaces, cartonPlan } from "../../../modules/wine-carrier/rates"
import type { EmailNotification } from "../types"

const PICKUP = "pickup"

const ORDER_FIELDS = [
  "id",
  "display_id",
  "created_at",
  "email",
  "currency_code",
  "total",
  "tax_total",
  "shipping_total",
  "discount_total",
  "shipping_address.first_name",
  "shipping_address.last_name",
  "shipping_address.company",
  "shipping_address.address_1",
  "shipping_address.address_2",
  "shipping_address.postal_code",
  "shipping_address.city",
  "shipping_address.phone",
  "items.product_title",
  "items.variant_title",
  "items.quantity",
  "items.unit_price",
  "items.original_total",
  "shipping_methods.shipping_option_id",
]

const loadOrder = async (
  container: MedusaContainer,
  orderId: string,
): Promise<OrderEmailData> => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "order",
    fields: ORDER_FIELDS,
    filters: { id: orderId },
  })
  const order = data[0]
  if (!order?.email) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Order ${orderId} not found, or without an e-mail address.`,
    )
  }

  const optionId = order.shipping_methods?.[0]?.shipping_option_id
  const { data: options } = optionId
    ? await query.graph({
        entity: "shipping_option",
        fields: ["id", "service_zone.fulfillment_set.type"],
        filters: { id: optionId },
      })
    : { data: [] }
  const method =
    options[0]?.service_zone?.fulfillment_set?.type === PICKUP
      ? "pickup"
      : "home"

  const address = order.shipping_address
  const items = (order.items ?? []).flatMap((item) =>
    item
      ? [
          {
            title: item.product_title ?? "",
            variant_title: item.variant_title ?? null,
            detail: item.variant_title ?? null,
            quantity: Number(item.quantity),
            unit_price: Number(item.unit_price),
            // Before discount: the discount has its own row.
            total: Number(item.original_total),
          },
        ]
      : [],
  )
  const name = [address?.first_name, address?.last_name]
    .filter(Boolean)
    .join(" ")

  return {
    display_id: Number(order.display_id ?? 0),
    created_at: new Date(order.created_at).toISOString(),
    method,
    customer: {
      first_name: address?.first_name ?? "",
      name,
      email: order.email,
      phone: address?.phone ?? null,
    },
    address:
      method === "home"
        ? [
            name,
            address?.company,
            address?.address_1,
            address?.address_2,
            [address?.postal_code, address?.city].filter(Boolean).join(" "),
          ].filter((line): line is string => Boolean(line))
        : [],
    items,
    bottles: items.reduce((sum, item) => sum + item.quantity, 0),
    cartons: cartonPlan(cartonPlaces(items)).cartons,
    discount_total: Number(order.discount_total),
    shipping_total: Number(order.shipping_total),
    tax_total: Number(order.tax_total),
    total: Number(order.total),
    currency_code: order.currency_code ?? "eur",
  }
}

/**
 * Writes the two e-mails of a new order: the confirmation to the customer and
 * the alert to the domain (DOMAIN_EMAIL).
 */
export const composeOrderPlacedEmailsStep = createStep(
  "compose-order-placed-emails",
  async ({ order_id }: { order_id: string }, { container }) => {
    const order = await loadOrder(container, order_id)
    const common = {
      channel: "email" as const,
      trigger_type: OrderWorkflowEvents.PLACED,
      resource_type: "order",
      resource_id: order_id,
    }
    const emails: EmailNotification[] = [
      {
        ...common,
        to: order.customer.email,
        template: "order-confirmation",
        content: orderConfirmationEmail(order, {
          storefrontUrl: storefrontUrl(),
        }),
        provider_data: { reply_to: DOMAIN_CONTACT.email },
        idempotency_key: `order-confirmation-${order_id}`,
      },
    ]
    const domainEmail = process.env.DOMAIN_EMAIL
    if (domainEmail) {
      emails.push({
        ...common,
        to: domainEmail,
        template: "new-order",
        content: newOrderEmail(order, {
          adminUrl: adminUrl(),
        }),
        provider_data: { reply_to: order.customer.email },
        idempotency_key: `new-order-${order_id}`,
      })
    } else {
      container
        .resolve(ContainerRegistrationKeys.LOGGER)
        .warn("DOMAIN_EMAIL is not set: the domain is not told of new orders.")
    }
    return new StepResponse(emails)
  },
)

export type ComposeFulfillmentEmailInput = {
  fulfillment_id: string
  /** `shipped`: handed to the carrier. `packed`: prepared at the domain. */
  moment: "packed" | "shipped"
}

/**
 * Writes the customer's e-mail when an order moves on: "shipped" for a home
 * delivery, "ready" for a pickup. Nothing for a home delivery that is only
 * packed, nor for a pickup marked as shipped.
 */
export const composeFulfillmentEmailStep = createStep(
  "compose-fulfillment-email",
  async (
    { fulfillment_id, moment }: ComposeFulfillmentEmailInput,
    { container },
  ) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "fulfillment",
      fields: ["id", "canceled_at", "order.id", "labels.tracking_number"],
      filters: { id: fulfillment_id },
    })
    const fulfillment = data[0]
    const orderId = fulfillment?.order?.id
    if (!orderId || fulfillment.canceled_at) {
      return new StepResponse<EmailNotification[]>([])
    }

    const order = await loadOrder(container, orderId)
    const shipped = moment === "shipped"
    if (shipped !== (order.method === "home")) {
      return new StepResponse<EmailNotification[]>([])
    }

    const trackingNumber =
      fulfillment.labels?.find((label) => label?.tracking_number)
        ?.tracking_number ?? null
    const template = shipped ? "order-shipped" : "order-ready-for-pickup"
    return new StepResponse<EmailNotification[]>([
      {
        to: order.customer.email,
        channel: "email",
        template,
        content: shipped
          ? orderShippedEmail(order, trackingNumber)
          : orderReadyForPickupEmail(order),
        provider_data: { reply_to: DOMAIN_CONTACT.email },
        trigger_type: shipped
          ? FulfillmentWorkflowEvents.SHIPMENT_CREATED
          : OrderWorkflowEvents.FULFILLMENT_CREATED,
        resource_type: "fulfillment",
        resource_id: fulfillment_id,
        idempotency_key: `${template}-${fulfillment_id}`,
      },
    ])
  },
)

/** Writes the customer's e-mail when the domain cancels an order. */
export const composeOrderCanceledEmailStep = createStep(
  "compose-order-canceled-email",
  async ({ order_id }: { order_id: string }, { container }) => {
    const order = await loadOrder(container, order_id)
    const emails: EmailNotification[] = [
      {
        to: order.customer.email,
        channel: "email",
        template: "order-canceled",
        content: orderCanceledEmail(order),
        provider_data: { reply_to: DOMAIN_CONTACT.email },
        trigger_type: OrderWorkflowEvents.CANCELED,
        resource_type: "order",
        resource_id: order_id,
        idempotency_key: `order-canceled-${order_id}`,
      },
    ]
    return new StepResponse(emails)
  },
)

export type ComposeOrderTransferEmailInput = {
  order_id: string
  order_change_id: string
}

/**
 * Writes the e-mail asking the order's address to accept attaching the order
 * to a customer account. The token is in the transfer's order change.
 */
export const composeOrderTransferEmailStep = createStep(
  "compose-order-transfer-email",
  async (
    { order_id, order_change_id }: ComposeOrderTransferEmailInput,
    { container },
  ) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "order_change",
      fields: ["id", "order_id", "actions.details"],
      filters: { id: order_change_id },
    })
    const details = (data[0]?.actions ?? [])
      .map((action) => (action?.details ?? {}) as Record<string, unknown>)
      .find((d) => typeof d.token === "string")
    const token = details?.token
    const to = details?.original_email
    if (
      data[0]?.order_id !== order_id ||
      typeof token !== "string" ||
      typeof to !== "string"
    ) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `No transfer request ${order_change_id} on order ${order_id}.`,
      )
    }
    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["id", "display_id"],
      filters: { id: order_id },
    })
    const url = `${storefrontUrl()}/fr/order/${order_id}/transfer/${encodeURIComponent(token)}`
    const emails: EmailNotification[] = [
      {
        to,
        channel: "email",
        template: "order-transfer",
        content: orderTransferEmail(
          { display_id: Number(orders[0]?.display_id ?? 0) },
          url,
        ),
        provider_data: { reply_to: DOMAIN_CONTACT.email },
        trigger_type: OrderWorkflowEvents.TRANSFER_REQUESTED,
        resource_type: "order",
        resource_id: order_id,
        idempotency_key: `order-transfer-${order_change_id}`,
      },
    ]
    return new StepResponse(emails)
  },
)
