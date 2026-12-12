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

/** Carton places taken by the lines of an order, rounded up. */
export function cartonPlaces(
  items: { variant_title?: string | null; quantity: number }[],
) {
  return Math.ceil(
    items.reduce(
      (sum, item) => sum + item.quantity * bottleEquivalent(item.variant_title),
      0,
    ),
  )
}

/** Cartons of one size in a packing: `count` cartons of `bottles` bottles. */
export type CartonCount = { bottles: number; count: number }

/**
 * The cheapest set of cartons holding `bottles` bottles (e.g. 18 = 12 + 6,
 * 4 = one 6 when cheaper than 3 + 1), largest cartons first, with its price.
 * The packing is the same past the free delivery threshold; only the price
 * the customer pays changes (see `shippingPrice`).
 */
export function cartonPlan(bottles: number): {
  cartons: CartonCount[]
  price: number
} {
  if (bottles <= 0) {
    return { cartons: [], price: 0 }
  }
  // cheapest[n]: price of the cheapest cartons holding at least n bottles;
  // last[n]: the carton that ends that packing.
  const cheapest = [0]
  const last: number[] = [0]
  for (let n = 1; n <= bottles; n++) {
    cheapest[n] = Infinity
    for (const carton of CARTON_RATES) {
      const price = carton.price + cheapest[Math.max(0, n - carton.bottles)]
      if (price < cheapest[n]) {
        cheapest[n] = price
        last[n] = carton.bottles
      }
    }
  }
  const counts = new Map<number, number>()
  for (let n = bottles; n > 0; n -= last[n]) {
    counts.set(last[n], (counts.get(last[n]) ?? 0) + 1)
  }
  const cartons = [...counts]
    .map(([size, count]) => ({ bottles: size, count }))
    .sort((a, b) => b.bottles - a.bottles)
  return { cartons, price: cheapest[bottles] }
}

/**
 * What the customer pays to ship `bottles` bottles: the cheapest set of
 * cartons, or nothing from the free delivery threshold on.
 */
export function shippingPrice(bottles: number): number {
  if (bottles <= 0 || bottles >= FREE_SHIPPING_FROM_BOTTLES) {
    return 0
  }
  return cartonPlan(bottles).price
}

/** French postal codes of Corsica (2A and 2B), not delivered. */
export function isCorsicanPostalCode(postalCode: string | null | undefined) {
  return /^20\d{3}$/.test((postalCode ?? "").replace(/\s/g, ""))
}
