import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { removeCustomerAccountWorkflow } from "@medusajs/medusa/core-flows"

import { VISIT_MODULE } from "../modules/visit"
import type VisitModuleService from "../modules/visit/service"

/** Every address used by tests ends with this (e2e suite, manual checks). */
const TEST_DOMAIN = "@long-pech.test"

/**
 * Deletes what the tests left behind: customers (with their login), orders
 * (their reserved bottles freed, their shipped bottles back in stock),
 * carts, visit requests and notifications of `@long-pech.test` addresses.
 * Real customers are never touched.
 *
 *   pnpm test:clean
 */
export default async function cleanTestData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const like = { $ilike: `%${TEST_DOMAIN}` }

  const customers = await container
    .resolve(Modules.CUSTOMER)
    .listCustomers({ email: like }, { select: ["id"] })
  for (const customer of customers) {
    await removeCustomerAccountWorkflow(container).run({
      input: { customerId: customer.id },
    })
  }

  // The order and cart modules' typed filters have no `email`: Query does.
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: orders } = await query.graph({
    entity: "order",
    fields: [
      "id",
      "items.id",
      "items.detail.fulfilled_quantity",
      "items.variant.inventory_items.inventory_item_id",
      "items.variant.inventory_items.inventory.location_levels.location_id",
    ],
    filters: { email: like },
  })
  const orderModule = container.resolve(Modules.ORDER)
  if (orders.length) {
    // Bottles reserved by these orders go back on sale.
    const lineItemIds = orders.flatMap((order) =>
      (order.items ?? []).flatMap((item) => (item ? [item.id] : [])),
    )
    const inventory = container.resolve(Modules.INVENTORY)
    if (lineItemIds.length) {
      await inventory.deleteReservationItemsByLineItem(lineItemIds)
    }
    // Bottles of test orders already shipped or picked up go back in stock.
    const restock = orders.flatMap((order) =>
      (order.items ?? []).flatMap((item) => {
        const fulfilled = Number(item?.detail?.fulfilled_quantity ?? 0)
        const entry = item?.variant?.inventory_items?.[0]
        const locationId = entry?.inventory?.location_levels?.[0]?.location_id
        return fulfilled > 0 && entry && locationId
          ? [
              {
                inventoryItemId: entry.inventory_item_id,
                locationId,
                adjustment: fulfilled,
              },
            ]
          : []
      }),
    )
    if (restock.length) {
      await inventory.adjustInventory(restock)
    }
    await orderModule.softDeleteOrders(orders.map((order) => order.id))
  }

  const cartModule = container.resolve(Modules.CART)
  const { data: carts } = await query.graph({
    entity: "cart",
    fields: ["id"],
    filters: { email: like },
  })
  if (carts.length) {
    await cartModule.softDeleteCarts(carts.map((cart) => cart.id))
  }

  const visits = container.resolve<VisitModuleService>(VISIT_MODULE)
  const requests = await visits.listVisitRequests(
    { email: like },
    { select: ["id"] },
  )
  if (requests.length) {
    await visits.softDeleteVisitRequests(requests.map((request) => request.id))
  }

  const notificationModule = container.resolve(Modules.NOTIFICATION)
  const notifications = await notificationModule.listNotifications(
    { to: like },
    { select: ["id"] },
  )

  logger.info(
    `Test data removed: ${customers.length} customers, ${orders.length} orders, ${carts.length} carts, ${requests.length} visit requests (${notifications.length} notifications to test addresses are kept: the notification module has no delete).`,
  )
}
