import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { updateProductVariantsWorkflow } from "@medusajs/medusa/core-flows"

/**
 * Gives every cuvée a provisional bottle price (euros, VAT included) and the
 * carton price tiers: −5 % from 3 bottles, −10 % from 6, −15 % from 12, per
 * variant (same cuvée, vintage and format). The cart applies the tier from the
 * line's quantity; the domain's real prices replace these in the admin.
 *
 * Idempotent: each run replaces the variants' euro prices with these.
 *
 * Run: pnpm exec medusa exec ./src/scripts/set-provisional-prices.ts (from apps/backend)
 */

/** Provisional price of one bottle, in euros VAT included, by product handle. */
const BOTTLE_PRICES: Record<string, number> = {
  "jean-gabriel-rouge": 22,
  "michael-vendange-tardive": 19,
  occimore: 35,
  raphael: 16,
  "la-boussole": 11.5,
  mathieu: 9.5,
  "fraicheur-perle": 8.5,
  "douceurs-des-brumes": 10,
  "methode-ancestrale-brut": 12.5,
  "miss-pink": 9.5,
  "envol-sauvignon": 7.5,
  "envol-colombard": 7,
  "envol-rose-gamay": 7,
}

/** Carton tiers: from this many bottles, this discount on each bottle. */
const CARTON_TIERS = [
  { minQuantity: 3, maxQuantity: 5, discount: 0.05 },
  { minQuantity: 6, maxQuantity: 11, discount: 0.1 },
  { minQuantity: 12, maxQuantity: undefined, discount: 0.15 },
]

/** Bottle price after a discount, rounded to the cent. */
function discounted(price: number, discount: number): number {
  return Math.round(price * (1 - discount) * 100) / 100
}

export default async function setProvisionalPrices({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["handle", "variants.id"],
    filters: { handle: Object.keys(BOTTLE_PRICES) },
  })

  const missing = Object.keys(BOTTLE_PRICES).filter(
    (handle) => !products.some((product) => product.handle === handle),
  )
  if (missing.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Cuvées not found: ${missing.join(", ")}`,
    )
  }

  const updates = products.flatMap((product) => {
    const price = BOTTLE_PRICES[product.handle]
    return product.variants.map((variant) => ({
      id: variant.id,
      prices: [
        { currency_code: "eur", amount: price },
        ...CARTON_TIERS.map((tier) => ({
          currency_code: "eur",
          amount: discounted(price, tier.discount),
          min_quantity: tier.minQuantity,
          max_quantity: tier.maxQuantity,
        })),
      ],
    }))
  })

  await updateProductVariantsWorkflow(container).run({
    input: { product_variants: updates },
  })
  logger.info(
    `Provisional prices and carton tiers set on ${updates.length} variants.`,
  )
}
