import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import {
  createInventoryItemsWorkflow,
  createInventoryLevelsWorkflow,
  updateProductVariantsWorkflow,
} from "@medusajs/medusa/core-flows"

/**
 * PROVISIONAL bottles in stock for each wine (cuvée × vintage × format), until
 * the domain enters its real stock in the admin (Inventory). Listed in
 * docs/A_COMPLETER.md.
 */
export const PROVISIONAL_STOCK = 60

/**
 * Tracks the stock of every wine at the domain: each variant gets an inventory
 * item with a level at the domain's stock location, and `manage_inventory`.
 * Medusa then refuses to sell more than is in stock, reserves bottles when an
 * order is placed, and takes them off when it is prepared.
 *
 * Idempotent: a wine already tracked keeps its stock (never reset).
 */
export default async function setupInventory({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  const { data: locations } = await query.graph({
    entity: "stock_location",
    fields: ["id"],
  })
  const locationId = locations[0]?.id
  if (!locationId) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "No stock location")
  }

  const { data: variants } = await query.graph({
    entity: "product_variant",
    fields: [
      "id",
      "sku",
      "title",
      "manage_inventory",
      "product.title",
      "inventory_items.inventory_item_id",
      "inventory_items.inventory.location_levels.location_id",
    ],
  })

  let created = 0
  let levels = 0
  for (const variant of variants) {
    const items = (variant.inventory_items ?? []).flatMap((entry) =>
      entry ? [entry] : [],
    )

    if (!items.length) {
      const {
        result: [item],
      } = await createInventoryItemsWorkflow(container).run({
        input: {
          items: [
            {
              sku: variant.sku ?? undefined,
              title:
                `${variant.product?.title ?? ""} ${variant.title ?? ""}`.trim(),
              location_levels: [
                {
                  location_id: locationId,
                  stocked_quantity: PROVISIONAL_STOCK,
                },
              ],
            },
          ],
        },
      })
      await link.create({
        [Modules.PRODUCT]: { variant_id: variant.id },
        [Modules.INVENTORY]: { inventory_item_id: item.id },
      })
      created++
      continue
    }

    for (const entry of items) {
      const atDomain = (entry.inventory?.location_levels ?? []).some(
        (level) => level?.location_id === locationId,
      )
      if (!atDomain) {
        await createInventoryLevelsWorkflow(container).run({
          input: {
            inventory_levels: [
              {
                inventory_item_id: entry.inventory_item_id,
                location_id: locationId,
                stocked_quantity: PROVISIONAL_STOCK,
              },
            ],
          },
        })
        levels++
      }
    }
  }

  const untracked = variants
    .filter((variant) => !variant.manage_inventory)
    .map((variant) => variant.id)
  if (untracked.length) {
    await updateProductVariantsWorkflow(container).run({
      input: {
        selector: { id: untracked },
        update: { manage_inventory: true, allow_backorder: false },
      },
    })
  }

  logger.info(
    `Inventory: ${variants.length} wines, ${created} stock entries created (${PROVISIONAL_STOCK} bottles each, provisional), ${levels} added at the domain, ${untracked.length} now tracked.`,
  )
}
