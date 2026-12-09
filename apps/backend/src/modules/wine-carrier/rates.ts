import { bottleFormatByLabel } from "../wine/constants"

/**
 * Shipping rates of the wine carrier, VAT included, in euros. Bottles travel in
 * cartons of 1, 3, 6 or 12; an order is packed in the cheapest set of cartons
 * that holds all its bottles. The storefront's /livraison page repeats this
 * grid: keep them in step.
 */

/** Price of one carton, by the number of bottles it holds. */
export const CARTON_RATES: ReadonlyArray<{ bottles: number; price: number }> = [
  { bottles: 1, price: 9 },
  { bottles: 3, price: 12 },
  { bottles: 6, price: 15 },
  { bottles: 12, price: 19 },
]

/** From this many bottles, delivery is free. */
export const FREE_SHIPPING_FROM_BOTTLES = 24

/**
 * Carton places taken by one bottle of a variant, from the format at the end
 * of its title ("2022 · Magnum 150 cl" → 2). Unknown formats count as one.
 */
export function bottleEquivalent(variantTitle: string | null | undefined) {
  const label = variantTitle?.split(" · ").pop() ?? ""
  return bottleFormatByLabel(label)?.bottle_equivalent ?? 1
}

/**
 * Cheapest price to ship `bottles` bottles: the cartons are combined freely
 * (e.g. 18 = 12 + 6, 4 = 3 + 1 or one 6 if cheaper). Zero bottles cost nothing.
 */
export function shippingPrice(bottles: number): number {
  if (bottles <= 0 || bottles >= FREE_SHIPPING_FROM_BOTTLES) {
    return 0
  }
  // cheapest[n]: cheapest cartons holding at least n bottles.
  const cheapest = [0]
  for (let n = 1; n <= bottles; n++) {
    cheapest[n] = Math.min(
      ...CARTON_RATES.map(
        (carton) => carton.price + cheapest[Math.max(0, n - carton.bottles)],
      ),
    )
  }
  return cheapest[bottles]
}

/** French postal codes of Corsica (2A and 2B), not delivered. */
export function isCorsicanPostalCode(postalCode: string | null | undefined) {
  return /^20\d{3}$/.test((postalCode ?? "").replace(/\s/g, ""))
}
