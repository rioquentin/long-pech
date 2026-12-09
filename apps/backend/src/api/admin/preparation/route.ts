import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import {
  bottleEquivalent,
  cartonPlan,
} from "../../../modules/wine-carrier/rates"
import type {
  AdminPreparationListResponse,
  AdminPreparationOrder,
  PreparationPayment,
  PreparationStage,
} from "./types"

/** Orders shipped or picked up stay on the page this long. */
const DONE_KEPT_DAYS = 14

const ORDER_FIELDS = [
  "id",
  "display_id",
  "created_at",
  "status",
  "email",
  "total",
  "currency_code",
  "shipping_address.first_name",
  "shipping_address.last_name",
  "shipping_address.company",
  "shipping_address.address_1",
  "shipping_address.address_2",
  "shipping_address.postal_code",
  "shipping_address.city",
  "shipping_address.phone",
  "items.id",
  "items.product_title",
  "items.variant_title",
  "items.quantity",
  "shipping_methods.name",
  "shipping_methods.shipping_option_id",
  "fulfillments.id",
  "fulfillments.canceled_at",
  "fulfillments.shipped_at",
  "fulfillments.delivered_at",
  "fulfillments.labels.tracking_number",
  "payment_collections.status",
]

const paymentOf = (statuses: (string | undefined)[]): PreparationPayment =>
  statuses.includes("completed")
    ? "paid"
    : statuses.some((s) => s === "authorized" || s === "partially_authorized")
      ? "authorized"
      : "not_paid"

/**
 * The orders the domain has to prepare, the pickups waiting at the domain,
 * and the orders sent or collected in the last two weeks, oldest first, with
 * the bottles and cartons each one needs.
 */
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<AdminPreparationListResponse>,
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data: options } = await query.graph({
    entity: "shipping_option",
    fields: ["id", "service_zone.fulfillment_set.type"],
  })
  const pickupOptionIds = new Set(
    options
      .filter((o) => o.service_zone?.fulfillment_set?.type === "pickup")
      .map((o) => o.id),
  )

  const { data: orders } = await query.graph({
    entity: "order",
    fields: ORDER_FIELDS,
    pagination: { order: { created_at: "ASC" }, take: 500 },
  })

  const doneSince = Date.now() - DONE_KEPT_DAYS * 24 * 60 * 60 * 1000
  const result: AdminPreparationOrder[] = []

  for (const order of orders) {
    if (!order || order.status === "canceled") {
      continue
    }
    const shippingMethod = order.shipping_methods?.[0]
    const method =
      shippingMethod?.shipping_option_id &&
      pickupOptionIds.has(shippingMethod.shipping_option_id)
        ? "pickup"
        : "home"
    const fulfillment = (order.fulfillments ?? []).find(
      (f) => f && !f.canceled_at,
    )
    const stage: PreparationStage = !fulfillment
      ? "to_prepare"
      : method === "pickup" && !fulfillment.delivered_at
        ? "awaiting_pickup"
        : "done"
    const doneAt = fulfillment?.delivered_at ?? fulfillment?.shipped_at
    if (
      stage === "done" &&
      (!doneAt || new Date(doneAt).getTime() < doneSince)
    ) {
      continue
    }

    const items = (order.items ?? []).flatMap((item) =>
      item
        ? [
            {
              id: item.id,
              product_title: item.product_title ?? "",
              variant_title: item.variant_title ?? null,
              quantity: Number(item.quantity),
            },
          ]
        : [],
    )
    const bottles = Math.ceil(
      items.reduce(
        (sum, item) =>
          sum + item.quantity * bottleEquivalent(item.variant_title),
        0,
      ),
    )
    const address = order.shipping_address

    result.push({
      id: order.id,
      display_id: Number(order.display_id ?? 0),
      created_at: String(order.created_at),
      stage,
      method,
      method_name: shippingMethod?.name ?? "",
      customer: {
        name: [address?.first_name, address?.last_name]
          .filter(Boolean)
          .join(" "),
        email: order.email ?? "",
        phone: address?.phone ?? null,
      },
      address:
        method === "home" && address
          ? {
              company: address.company ?? null,
              address_1: address.address_1 ?? null,
              address_2: address.address_2 ?? null,
              postal_code: address.postal_code ?? null,
              city: address.city ?? null,
            }
          : null,
      items,
      bottles,
      cartons: cartonPlan(bottles).cartons,
      total: Number(order.total),
      currency_code: order.currency_code ?? "eur",
      payment: paymentOf(
        (order.payment_collections ?? []).map((pc) => pc?.status),
      ),
      shipped_at: fulfillment?.shipped_at
        ? String(fulfillment.shipped_at)
        : null,
      delivered_at: fulfillment?.delivered_at
        ? String(fulfillment.delivered_at)
        : null,
      tracking_number:
        fulfillment?.labels?.find((l) => l?.tracking_number)?.tracking_number ??
        null,
    })
  }

  res.json({ orders: result })
}
