/**
 * Carton tiers: from this many bottles of one wine (same cuvée, vintage and
 * format), this discount on each bottle. Medusa's cart applies the tier from
 * the line's quantity.
 */
export const CARTON_TIERS = [
  { minQuantity: 3, maxQuantity: 5, discount: 0.05 },
  { minQuantity: 6, maxQuantity: 11, discount: 0.1 },
  { minQuantity: 12, maxQuantity: undefined, discount: 0.15 },
]

/** Bottle price after a discount, rounded to the cent. */
export function discounted(price: number, discount: number): number {
  return Math.round(price * (1 - discount) * 100) / 100
}

/**
 * The euro prices of a variant for a bottle price (VAT included): the bottle
 * price, then one price per carton tier.
 */
export function cartonPriceSet(price: number) {
  return [
    { currency_code: "eur", amount: price },
    ...CARTON_TIERS.map((tier) => ({
      currency_code: "eur",
      amount: discounted(price, tier.discount),
      min_quantity: tier.minQuantity,
      max_quantity: tier.maxQuantity,
    })),
  ]
}
