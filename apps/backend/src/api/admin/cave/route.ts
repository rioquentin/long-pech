import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  ProductStatus,
} from "@medusajs/framework/utils"

import type { AdminCaveRange, AdminCaveResponse } from "./types"

const rankOf = (metadata: Record<string, unknown> | null | undefined) => {
  const rank = Number(metadata?.rank)
  return Number.isFinite(rank) ? rank : Infinity
}

/**
 * The domain's wines by range, in the ranges' order: stock at the domain,
 * bottles reserved by orders, bottle price, and whether the cuvée is on sale.
 */
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<AdminCaveResponse>,
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: products } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "title",
      "status",
      "collection.title",
      "collection.metadata",
      "variants.id",
      "variants.title",
      "variants.manage_inventory",
      "variants.price_set.prices.amount",
      "variants.price_set.prices.currency_code",
      "variants.price_set.prices.min_quantity",
      "variants.inventory_items.inventory.location_levels.stocked_quantity",
      "variants.inventory_items.inventory.location_levels.reserved_quantity",
    ],
  })

  const ranges = new Map<string, AdminCaveRange & { rank: number }>()
  for (const product of products) {
    const title = product.collection?.title ?? "Sans gamme"
    const range = ranges.get(title) ?? {
      title,
      rank: rankOf(product.collection?.metadata),
      cuvees: [],
    }
    ranges.set(title, range)

    range.cuvees.push({
      product_id: product.id,
      title: product.title,
      on_sale: product.status === ProductStatus.PUBLISHED,
      wines: (product.variants ?? []).flatMap((variant) => {
        if (!variant) {
          return []
        }
        const level =
          variant.inventory_items?.[0]?.inventory?.location_levels?.[0]
        const price = (variant.price_set?.prices ?? []).find(
          (p) => p?.currency_code === "eur" && !p.min_quantity,
        )
        return [
          {
            variant_id: variant.id,
            title: variant.title ?? "",
            stocked:
              variant.manage_inventory && level
                ? Number(level.stocked_quantity)
                : null,
            reserved: level ? Number(level.reserved_quantity) : 0,
            price: price ? Number(price.amount) : null,
          },
        ]
      }),
    })
  }

  res.json({
    ranges: [...ranges.values()]
      .sort((a, b) => a.rank - b.rank)
      .map(({ title, cuvees }) => ({
        title,
        cuvees: cuvees.sort((a, b) => a.title.localeCompare(b.title, "fr")),
      })),
  })
}
