import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"

import { WINE_OPTION_TITLES } from "../modules/wine/constants"
import { setVariantVintageWorkflow } from "../workflows/wine/set-variant-vintage"
import { upsertProductCuveeWorkflow } from "../workflows/wine/upsert-product-cuvee"
import { createProductVintageWorkflow } from "../workflows/wine/vintages"

/**
 * Creates one TEST cuvée to check the wine model end to end (admin widget,
 * store API). The data is made up and clearly labelled as such; real cuvées
 * come from the domain.
 *
 * Run: pnpm exec medusa exec ./src/scripts/seed-test-wine.ts (from apps/backend)
 */
export default async function seedTestWine({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const handle = "cuvee-de-test"

  const { data: existing } = await query.graph({
    entity: "product",
    fields: ["id"],
    filters: { handle },
  })
  if (existing.length) {
    logger.info(`Test cuvée already exists (${existing[0].id}), nothing to do.`)
    return
  }

  const salesChannels = await container
    .resolve(Modules.SALES_CHANNEL)
    .listSalesChannels({ name: "Default Sales Channel" })
  const shippingProfiles = await container
    .resolve(Modules.FULFILLMENT)
    .listShippingProfiles({ type: "default" })

  const years = ["2021", "2022"]
  const formats = [
    { label: "75 cl", price: 14 },
    { label: "Magnum 150 cl", price: 32 },
  ]

  const { result } = await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          title: "Cuvée de test",
          handle,
          subtitle: "Données de démonstration, à remplacer",
          description:
            "Cuvée fictive créée pour tester la fiche vin. Aucune information de ce produit n'est réelle.",
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfiles[0]?.id,
          sales_channels: salesChannels.map(({ id }) => ({ id })),
          options: [
            { title: WINE_OPTION_TITLES.vintage, values: years },
            {
              title: WINE_OPTION_TITLES.format,
              values: formats.map((format) => format.label),
            },
          ],
          variants: years.flatMap((year) =>
            formats.map((format) => ({
              title: `${year} · ${format.label}`,
              sku: `TEST-${year}-${format.label.replace(/\D+/g, "")}`,
              manage_inventory: false,
              options: {
                [WINE_OPTION_TITLES.vintage]: year,
                [WINE_OPTION_TITLES.format]: format.label,
              },
              prices: [{ amount: format.price, currency_code: "eur" }],
            }))
          ),
        },
      ],
    },
  })
  const product = result[0]

  await upsertProductCuveeWorkflow(container).run({
    input: {
      product_id: product.id,
      color: "red",
      appellation: "Gaillac",
      mention: null,
      serving_temperature_min: 15,
      serving_temperature_max: 17,
      food_pairings: ["Exemple d'accord 1", "Exemple d'accord 2"],
      grapes: [
        { variety: "Cépage A", percentage: 60 },
        { variety: "Cépage B", percentage: 40 },
      ],
    },
  })

  for (const year of years) {
    await createProductVintageWorkflow(container).run({
      input: {
        product_id: product.id,
        vintage: {
          year: Number(year),
          abv: 13,
          tasting_eye: "Note de test.",
          tasting_nose: "Note de test.",
          tasting_palate: "Note de test.",
          cellaring_until: Number(year) + 8,
        },
      },
    })
  }

  const { data } = await query.graph({
    entity: "product",
    fields: ["cuvee.vintages.id", "cuvee.vintages.year", "variants.id", "variants.title"],
    filters: { id: product.id },
  })
  const vintages = data[0]?.cuvee?.vintages ?? []
  for (const variant of data[0]?.variants ?? []) {
    const vintage = vintages.find(
      (candidate) => candidate && variant && variant.title.startsWith(String(candidate.year))
    )
    if (variant && vintage) {
      await setVariantVintageWorkflow(container).run({
        input: { product_id: product.id, variant_id: variant.id, vintage_id: vintage.id },
      })
    }
  }

  logger.info(`Created test cuvée ${product.id} (${handle}).`)
}
