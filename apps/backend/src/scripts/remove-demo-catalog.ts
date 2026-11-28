import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  deleteProductCategoriesWorkflow,
  deleteProductsWorkflow,
} from "@medusajs/medusa/core-flows"

/**
 * Removes the catalogue the Medusa starter seeds on a fresh database (four
 * clothing products and their categories) and the fake "Cuvée de test", so
 * that only the domain's cuvées remain. Region, sales channel, shipping and
 * keys from the starter seed are kept.
 *
 * Run: pnpm exec medusa exec ./src/scripts/remove-demo-catalog.ts (from apps/backend)
 */
const DEMO_PRODUCT_HANDLES = [
  "t-shirt",
  "sweatshirt",
  "sweatpants",
  "shorts",
  "cuvee-de-test",
]
const DEMO_CATEGORY_NAMES = ["Shirts", "Sweatshirts", "Pants", "Merch"]

export default async function removeDemoCatalog({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
    filters: { handle: DEMO_PRODUCT_HANDLES },
  })
  if (products.length) {
    await deleteProductsWorkflow(container).run({
      input: { ids: products.map((product) => product.id) },
    })
  }
  logger.info(
    `Demo products removed: ${products.map((p) => p.handle).join(", ") || "none"}`
  )

  const { data: categories } = await query.graph({
    entity: "product_category",
    fields: ["id", "name"],
    filters: { name: DEMO_CATEGORY_NAMES },
  })
  if (categories.length) {
    await deleteProductCategoriesWorkflow(container).run({
      input: categories.map((category) => category.id),
    })
  }
  logger.info(
    `Demo categories removed: ${categories.map((c) => c.name).join(", ") || "none"}`
  )
}
