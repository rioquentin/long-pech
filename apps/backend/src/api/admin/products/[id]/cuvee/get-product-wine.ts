import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"

import type { AdminProductWineResponse } from "../../../../../modules/wine/types/http"

/** Reads a product's wine data in the shape returned by the admin wine API. */
export async function getProductWine(
  scope: MedusaContainer,
  productId: string
): Promise<AdminProductWineResponse> {
  const query = scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "cuvee.*",
      "cuvee.grapes.*",
      "cuvee.vintages.*",
      "variants.id",
      "variants.title",
      "variants.vintage.id",
    ],
    filters: { id: productId },
  })
  const product = data[0]
  if (!product) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Produit ${productId} introuvable.`
    )
  }

  const cuvee = product.cuvee
  return {
    cuvee: cuvee
      ? {
          id: cuvee.id,
          color: cuvee.color,
          appellation: cuvee.appellation ?? null,
          mention: cuvee.mention ?? null,
          serving_temperature_min: cuvee.serving_temperature_min ?? null,
          serving_temperature_max: cuvee.serving_temperature_max ?? null,
          food_pairings: (cuvee.food_pairings ?? []).flatMap((pairing) =>
            pairing ? [pairing] : []
          ),
          grapes: (cuvee.grapes ?? [])
            .flatMap((grape) => (grape ? [grape] : []))
            .sort((a, b) => a.rank - b.rank)
            .map((grape) => ({
              id: grape.id,
              variety: grape.variety,
              percentage: grape.percentage ?? null,
              rank: grape.rank,
            })),
          vintages: (cuvee.vintages ?? [])
            .flatMap((vintage) => (vintage ? [vintage] : []))
            .sort((a, b) => b.year - a.year)
            .map((vintage) => ({
              id: vintage.id,
              year: vintage.year,
              abv: vintage.abv ?? null,
              tasting_eye: vintage.tasting_eye ?? null,
              tasting_nose: vintage.tasting_nose ?? null,
              tasting_palate: vintage.tasting_palate ?? null,
              cellaring_until: vintage.cellaring_until ?? null,
            })),
        }
      : null,
    variants: (product.variants ?? [])
      .flatMap((variant) => (variant ? [variant] : []))
      .map((variant) => ({
        id: variant.id,
        title: variant.title,
        vintage_id: variant.vintage?.id ?? null,
      })),
  }
}
