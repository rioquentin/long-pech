"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"

import { getCacheOptions } from "./cookies"
import { getRegion } from "./regions"

/** Wine colours, as stored by the backend wine module. */
export type WineColor =
  | "red"
  | "rose"
  | "white_dry"
  | "white_sweet"
  | "sparkling"

type StoreCuvee = {
  color: WineColor
  appellation: string | null
  mention: string | null
  grapes: { variety: string; percentage: number | null; rank: number }[]
  vintages: {
    year: number
    abv: number | null
    tasting_nose: string | null
    tasting_palate: string | null
  }[]
}

type StoreWineProduct = HttpTypes.StoreProduct & {
  cuvee?: StoreCuvee | null
}

/** One line of the wine list. */
export type CuveeLine = {
  handle: string
  name: string
  color: WineColor
  appellation: string | null
  mention: string | null
  grapes: string[]
  vintage: number | null
  abv: number | null
  /** A short tasting note: the nose, or the palate when there is no nose. */
  note: string | null
  /** Lowest variant price in the region, in major units; null when not priced yet. */
  price: { amount: number; currency_code: string } | null
}

/** A range (gamme) of cuvées, from a Medusa product collection. */
export type CuveeRange = {
  handle: string
  title: string
  tagline: string | null
  description: string | null
  cuvees: CuveeLine[]
}

const metadataText = (
  metadata: Record<string, unknown> | null | undefined,
  key: string
): string | null => {
  const value = metadata?.[key]
  return typeof value === "string" ? value : null
}

const metadataNumber = (
  metadata: Record<string, unknown> | null | undefined,
  key: string
): number => {
  const value = metadata?.[key]
  return typeof value === "number" ? value : Number.MAX_SAFE_INTEGER
}

function toLine(product: StoreWineProduct): CuveeLine | null {
  const cuvee = product.cuvee
  if (!cuvee || !product.handle) {
    return null
  }
  const vintage = [...cuvee.vintages].sort((a, b) => b.year - a.year)[0]
  const prices = (product.variants ?? []).flatMap((variant) => {
    const price = variant.calculated_price
    return price?.calculated_amount != null && price.currency_code
      ? [
          {
            amount: price.calculated_amount,
            currency_code: price.currency_code,
          },
        ]
      : []
  })
  const cheapest = prices.sort((a, b) => a.amount - b.amount)[0] ?? null

  return {
    handle: product.handle,
    name: product.title,
    color: cuvee.color,
    appellation: cuvee.appellation,
    mention: cuvee.mention,
    grapes: [...cuvee.grapes]
      .sort((a, b) => a.rank - b.rank)
      .map((grape) => grape.variety),
    vintage: vintage?.year ?? null,
    abv: vintage?.abv ?? null,
    note: vintage?.tasting_nose ?? vintage?.tasting_palate ?? null,
    price: cheapest,
  }
}

/**
 * The domain's cuvées grouped by range, in the ranges' order (collection
 * metadata `rank`), for the wine list on the home page.
 */
export async function listCuveeRanges(
  countryCode: string
): Promise<CuveeRange[]> {
  const region = await getRegion(countryCode)
  if (!region) {
    return []
  }

  const { products } = await sdk.client.fetch<{
    products: StoreWineProduct[]
  }>("/store/products", {
    method: "GET",
    query: {
      limit: 100,
      order: "created_at",
      region_id: region.id,
      fields:
        "id,title,handle,*collection,*variants.calculated_price,*cuvee,*cuvee.grapes,*cuvee.vintages",
    },
    next: { ...(await getCacheOptions("products")) },
    cache: "force-cache",
  })

  const ranges = new Map<string, CuveeRange & { rank: number }>()
  for (const product of products) {
    const collection = product.collection
    const line = toLine(product)
    if (!collection || !line) {
      continue
    }
    const range =
      ranges.get(collection.id) ??
      ranges
        .set(collection.id, {
          handle: collection.handle,
          title: collection.title,
          tagline: metadataText(collection.metadata, "tagline"),
          description: metadataText(collection.metadata, "description"),
          rank: metadataNumber(collection.metadata, "rank"),
          cuvees: [],
        })
        .get(collection.id)
    range?.cuvees.push(line)
  }

  return [...ranges.values()]
    .sort((a, b) => a.rank - b.rank)
    .map(({ rank: _rank, ...range }) => range)
}
