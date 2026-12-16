"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"

import {
  cartonTiers,
  type CartonTier,
  type StoreTierPrice,
} from "@lib/util/carton"

import { getCatalogCacheOptions } from "./cookies"
import { getRegion } from "./regions"

/** Wine colours, as stored by the backend wine module. */
export type WineColor =
  | "red"
  | "rose"
  | "white_dry"
  | "white_sweet"
  | "sparkling"

type StoreVintage = {
  year: number
  abv: number | null
  tasting_eye: string | null
  tasting_nose: string | null
  tasting_palate: string | null
  cellaring_until: number | null
}

type StoreCuvee = {
  color: WineColor
  appellation: string | null
  mention: string | null
  serving_temperature_min: number | null
  serving_temperature_max: number | null
  food_pairings: string[]
  grapes: { variety: string; percentage: number | null; rank: number }[]
  vintages: StoreVintage[]
}

type StoreWineProduct = Omit<HttpTypes.StoreProduct, "variants"> & {
  cuvee?: StoreCuvee | null
  variants:
    | (HttpTypes.StoreProductVariant & {
        vintage?: { year: number } | null
        prices?: StoreTierPrice[]
      })[]
    | null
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
  /** No format of any vintage left in stock. */
  soldOut: boolean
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
    soldOut:
      !!product.variants?.length &&
      product.variants.every(
        (variant) =>
          variant.manage_inventory &&
          !variant.allow_backorder &&
          (variant.inventory_quantity ?? 0) <= 0
      ),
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
        "id,title,handle,*collection,*variants.calculated_price,variants.manage_inventory,variants.allow_backorder,+variants.inventory_quantity,*cuvee,*cuvee.grapes,*cuvee.vintages",
    },
    next: { ...(await getCatalogCacheOptions("products")) },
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

/** What changes with each vintage of a cuvée. */
export type WineVintage = {
  year: number
  abv: number | null
  eye: string | null
  nose: string | null
  palate: string | null
  cellaringUntil: number | null
}

/** Everything the cuvée page shows, on top of the Medusa product. */
export type WineProduct = {
  /** The product with its options and priced variants, for the purchase block. */
  product: HttpTypes.StoreProduct
  color: WineColor
  appellation: string | null
  mention: string | null
  servingTemperature: { min: number | null; max: number | null }
  pairings: string[]
  grapes: { variety: string; percentage: number | null }[]
  /** Newest first. */
  vintages: WineVintage[]
  /** Vintage year of each variant, by variant id (null when not set). */
  variantYears: Record<string, number | null>
  /** Carton price tiers of each variant, by variant id. */
  variantTiers: Record<string, CartonTier[]>
  range: { handle: string; title: string; tagline: string | null } | null
  /** The other cuvées of the same range, as wine list lines. */
  siblings: CuveeLine[]
}

/**
 * A cuvée and its wine data, for its product page. Null when the product does
 * not exist or is not a wine (no cuvée linked).
 */
export async function getWineProduct(
  countryCode: string,
  handle: string
): Promise<WineProduct | null> {
  const region = await getRegion(countryCode)
  if (!region) {
    return null
  }

  const { products } = await sdk.client.fetch<{
    products: StoreWineProduct[]
  }>("/store/products", {
    method: "GET",
    query: {
      handle,
      limit: 1,
      region_id: region.id,
      fields:
        "*collection,*options,*options.values,*variants.options,*variants.calculated_price,+variants.prices,+variants.inventory_quantity,*variants.vintage,*cuvee,*cuvee.grapes,*cuvee.vintages",
    },
    next: { ...(await getCatalogCacheOptions("products")) },
    cache: "force-cache",
  })

  const product = products[0]
  const cuvee = product?.cuvee
  if (!product || !cuvee) {
    return null
  }

  const collection = product.collection
  const siblings = collection
    ? (await listCuveeRanges(countryCode))
        .find((range) => range.handle === collection.handle)
        ?.cuvees.filter((line) => line.handle !== product.handle) ?? []
    : []

  return {
    product,
    color: cuvee.color,
    appellation: cuvee.appellation,
    mention: cuvee.mention,
    servingTemperature: {
      min: cuvee.serving_temperature_min,
      max: cuvee.serving_temperature_max,
    },
    pairings: cuvee.food_pairings,
    grapes: [...cuvee.grapes]
      .sort((a, b) => a.rank - b.rank)
      .map(({ variety, percentage }) => ({ variety, percentage })),
    vintages: [...cuvee.vintages]
      .sort((a, b) => b.year - a.year)
      .map((vintage) => ({
        year: vintage.year,
        abv: vintage.abv,
        eye: vintage.tasting_eye,
        nose: vintage.tasting_nose,
        palate: vintage.tasting_palate,
        cellaringUntil: vintage.cellaring_until,
      })),
    variantYears: Object.fromEntries(
      (product.variants ?? []).map((variant) => [
        variant.id,
        variant.vintage?.year ?? null,
      ])
    ),
    variantTiers: Object.fromEntries(
      (product.variants ?? []).map((variant) => [
        variant.id,
        cartonTiers(variant.prices, region.currency_code),
      ])
    ),
    range: collection
      ? {
          handle: collection.handle,
          title: collection.title,
          tagline: metadataText(collection.metadata, "tagline"),
        }
      : null,
    siblings,
  }
}
