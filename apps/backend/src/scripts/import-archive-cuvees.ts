import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createCollectionsWorkflow,
  createProductsWorkflow,
} from "@medusajs/medusa/core-flows"

import {
  BOTTLE_FORMATS,
  WINE_OPTION_TITLES,
  type WineColor,
} from "../modules/wine/constants"
import { setVariantVintageWorkflow } from "../workflows/wine/set-variant-vintage"
import { upsertProductCuveeWorkflow } from "../workflows/wine/upsert-product-cuvee"
import { createProductVintageWorkflow } from "../workflows/wine/vintages"
import archive from "./data/archive-cuvees.json"

/**
 * Imports the domain's 13 cuvées from the archived showcase site (tag
 * vitrine-v1, content/fr/wines.json, extracted to data/archive-cuvees.json):
 * one Medusa collection per range, one product per cuvée with its wine data,
 * one variant for the archived vintage in its bottle format.
 *
 * Prices are not in the archive: variants are created without prices.
 * Idempotent: cuvées and ranges that already exist are skipped.
 *
 * Run: pnpm exec medusa exec ./src/scripts/import-archive-cuvees.ts (from apps/backend)
 */

type ArchiveCuvee = {
  slug: string
  name: string
  range: string
  type: string
  appellation?: string | null
  featured?: boolean
  grapes?: { name: string; percent?: number }[]
  story?: string
  servingTemp?: string
  tastingNotes?: { eye?: string; nose?: string; palate?: string }
  pairings?: string[]
  vintage?: number
  abv?: number
  cellaring?: string
  sku?: string
  sweetness?: string
  volumeMl?: number
}

/** The ranges (gammes), in the order the domain presents them. */
const RANGES: Record<
  string,
  { title: string; handle: string; tagline: string; text: string; rank: number }
> = {
  cuvees: {
    title: "Les Cuvées",
    handle: "les-cuvees",
    tagline: "L'expression du terroir",
    text: "Les cépages de Gaillac en assemblage : rouges de braucol et de duras, blanc perlé, blanc doux.",
    rank: 1,
  },
  envol: {
    title: "L'Envol des Hirondelles",
    handle: "l-envol-des-hirondelles",
    tagline: "Un cépage par cuvée",
    text: "Des vins en monocépage, en IGP Côtes du Tarn : sauvignon, colombard, gamay.",
    rank: 2,
  },
  signatures: {
    title: "Les Signatures",
    handle: "les-signatures",
    tagline: "L'empreinte de Sandra",
    text: "Chaque cuvée porte un prénom de la famille. Fûts de chêne, vendange tardive, élevage sous voile.",
    rank: 3,
  },
  bulles: {
    title: "Les Bulles",
    handle: "les-bulles",
    tagline: "La méthode ancestrale",
    text: "L'effervescent historique de Gaillac : un brut de mauzac et un rosé demi-sec.",
    rank: 4,
  },
}

function wineColor(cuvee: ArchiveCuvee): WineColor {
  switch (cuvee.type) {
    case "rouge":
      return "red"
    case "rose":
      return "rose"
    case "doux":
      return "white_sweet"
    case "effervescent":
      return "sparkling"
    default:
      return "white_dry"
  }
}

/** "16 °C" -> [16, 16]; "6 à 8 °C" -> [6, 8]. */
function servingRange(text?: string): [number | null, number | null] {
  const numbers = (text?.match(/\d+/g) ?? []).map(Number)
  if (!numbers.length) {
    return [null, null]
  }
  return [Math.min(...numbers), Math.max(...numbers)]
}

/** "10 ans" or "10 à 15 ans" after the vintage -> the last year to drink it. */
function cellaringUntil(vintage?: number, text?: string): number | null {
  const numbers = (text?.match(/\d+/g) ?? []).map(Number)
  if (!vintage || !numbers.length) {
    return null
  }
  return vintage + Math.max(...numbers)
}

/** Sweetness is part of the name of sparkling wines (brut, demi-sec). */
function mention(cuvee: ArchiveCuvee): string | null {
  if (cuvee.type !== "effervescent" || !cuvee.sweetness) {
    return null
  }
  return cuvee.sweetness.charAt(0).toUpperCase() + cuvee.sweetness.slice(1)
}

function formatLabel(volumeMl?: number): string {
  const format = BOTTLE_FORMATS.find(
    (candidate) => candidate.volume_ml === (volumeMl ?? 750)
  )
  if (!format) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `No bottle format for ${volumeMl} ml`
    )
  }
  return format.label
}

export default async function importArchiveCuvees({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const cuvees = archive as ArchiveCuvee[]

  const [salesChannel] = await container
    .resolve(Modules.SALES_CHANNEL)
    .listSalesChannels({ name: "Default Sales Channel" })
  const [shippingProfile] = await container
    .resolve(Modules.FULFILLMENT)
    .listShippingProfiles({ type: "default" })

  // Ranges -> collections.
  const { data: existingCollections } = await query.graph({
    entity: "product_collection",
    fields: ["id", "handle"],
    filters: { handle: Object.values(RANGES).map((range) => range.handle) },
  })
  const collectionIds = new Map(
    existingCollections.map((collection) => [collection.handle, collection.id])
  )
  const missingRanges = Object.values(RANGES).filter(
    (range) => !collectionIds.has(range.handle)
  )
  if (missingRanges.length) {
    const { result } = await createCollectionsWorkflow(container).run({
      input: {
        collections: missingRanges.map((range) => ({
          title: range.title,
          handle: range.handle,
          metadata: {
            tagline: range.tagline,
            description: range.text,
            rank: range.rank,
          },
        })),
      },
    })
    result.forEach((collection) =>
      collectionIds.set(collection.handle, collection.id)
    )
  }

  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["handle"],
    filters: { handle: cuvees.map((cuvee) => cuvee.slug) },
  })
  const existingHandles = new Set(existingProducts.map((product) => product.handle))

  for (const cuvee of cuvees) {
    if (existingHandles.has(cuvee.slug)) {
      logger.info(`${cuvee.name}: already imported, skipped.`)
      continue
    }
    const range = RANGES[cuvee.range]
    const vintageLabel = cuvee.vintage ? String(cuvee.vintage) : "Non millésimé"
    const format = formatLabel(cuvee.volumeMl)

    const { result } = await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: cuvee.name,
            handle: cuvee.slug,
            description: cuvee.story,
            status: ProductStatus.PUBLISHED,
            collection_id: range ? collectionIds.get(range.handle) : undefined,
            shipping_profile_id: shippingProfile?.id,
            sales_channels: salesChannel ? [{ id: salesChannel.id }] : [],
            metadata: { featured: cuvee.featured === true },
            options: [
              { title: WINE_OPTION_TITLES.vintage, values: [vintageLabel] },
              { title: WINE_OPTION_TITLES.format, values: [format] },
            ],
            variants: [
              {
                title: `${vintageLabel} · ${format}`,
                ean: cuvee.sku,
                manage_inventory: false,
                options: {
                  [WINE_OPTION_TITLES.vintage]: vintageLabel,
                  [WINE_OPTION_TITLES.format]: format,
                },
                prices: [],
              },
            ],
          },
        ],
      },
    })
    const product = result[0]

    const [temperatureMin, temperatureMax] = servingRange(cuvee.servingTemp)
    await upsertProductCuveeWorkflow(container).run({
      input: {
        product_id: product.id,
        color: wineColor(cuvee),
        appellation: cuvee.appellation ?? null,
        mention: mention(cuvee),
        serving_temperature_min: temperatureMin,
        serving_temperature_max: temperatureMax,
        food_pairings: cuvee.pairings ?? [],
        grapes: (cuvee.grapes ?? []).map((grape) => ({
          variety: grape.name,
          percentage: grape.percent ?? null,
        })),
      },
    })

    if (cuvee.vintage) {
      const { result: vintage } = await createProductVintageWorkflow(container).run({
        input: {
          product_id: product.id,
          vintage: {
            year: cuvee.vintage,
            abv: cuvee.abv ?? null,
            tasting_eye: cuvee.tastingNotes?.eye ?? null,
            tasting_nose: cuvee.tastingNotes?.nose ?? null,
            tasting_palate: cuvee.tastingNotes?.palate ?? null,
            cellaring_until: cellaringUntil(cuvee.vintage, cuvee.cellaring),
          },
        },
      })
      await setVariantVintageWorkflow(container).run({
        input: {
          product_id: product.id,
          variant_id: product.variants[0].id,
          vintage_id: vintage.id,
        },
      })
    }
    logger.info(`${cuvee.name}: imported.`)
  }
}
