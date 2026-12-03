/**
 * Carton pricing. A bottle's price drops with the quantity of the same wine
 * (cuvée, vintage, format) in the cart: the tiers are Medusa prices with a
 * minimum quantity, applied by the cart. The shop sells cartons of these sizes.
 */
export const CARTON_SIZES = [1, 3, 6, 12] as const

/** One price tier of a bottle, in major units, VAT included. */
export type CartonTier = {
  minQuantity: number
  maxQuantity: number | null
  amount: number
}

/** A variant price as the store API returns it with `+variants.prices`. */
export type StoreTierPrice = {
  amount: number
  currency_code: string
  min_quantity: number | null
  max_quantity: number | null
  price_list_id: string | null
  rules_count: number | null
}

/**
 * The bottle's tiers in a currency, cheapest quantity first. Prices from price
 * lists or with rules (customer groups…) are not carton tiers.
 */
export function cartonTiers(
  prices: StoreTierPrice[] | null | undefined,
  currencyCode: string
): CartonTier[] {
  return (prices ?? [])
    .filter(
      (price) =>
        price.currency_code === currencyCode &&
        !price.price_list_id &&
        !price.rules_count
    )
    .map((price) => ({
      minQuantity: price.min_quantity ?? 1,
      maxQuantity: price.max_quantity,
      amount: price.amount,
    }))
    .sort((a, b) => a.minQuantity - b.minQuantity)
}

/** The tier that applies to `quantity` bottles, if any. */
export function tierFor(
  tiers: CartonTier[],
  quantity: number
): CartonTier | undefined {
  return [...tiers]
    .reverse()
    .find(
      (tier) =>
        tier.minQuantity <= quantity &&
        (tier.maxQuantity == null || quantity <= tier.maxQuantity)
    )
}

/** Discount of `amount` against the single-bottle price, in whole percent. */
export function discountPercent(amount: number, basePrice: number): number {
  return basePrice > 0 ? Math.round((1 - amount / basePrice) * 100) : 0
}
