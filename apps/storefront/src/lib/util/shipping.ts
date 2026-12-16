/**
 * The wine carrier's rates, VAT included, for the delivery page and the cart.
 * The backend computes the real price (apps/backend/src/modules/wine-carrier/
 * rates.ts): keep these in step with it.
 */
export const SHIPPING_CARTON_RATES = [
  { bottles: 1, price: 9 },
  { bottles: 3, price: 12 },
  { bottles: 6, price: 15 },
  { bottles: 12, price: 19 },
] as const

/** From this many bottles, home delivery is free. */
export const FREE_SHIPPING_FROM_BOTTLES = 12

/**
 * PROVISIONAL delays, in working days, until the domain confirms them
 * (docs/A_COMPLETER.md). Shown on the product page, in the cart, at checkout
 * and on /livraison. Search engines get the same delays from the region's
 * metadata (backend `DEFAULT_REGION_STORE_POLICIES`): change both.
 */
export const DELIVERY_DAYS = {
  /** Packed and handed to the carrier, or ready at the domain. */
  preparation: 2,
  /** The carrier's own delay. */
  transit: { min: 2, max: 4 },
}

/** "3 à 6 jours ouvrés": from the order to the customer's door. */
export const HOME_DELIVERY_DELAY = `${
  DELIVERY_DAYS.preparation - 1 + DELIVERY_DAYS.transit.min
} à ${DELIVERY_DAYS.preparation + DELIVERY_DAYS.transit.max} jours ouvrés`

/** "2 jours ouvrés": until an order is ready to collect. */
export const PICKUP_DELAY = `${DELIVERY_DAYS.preparation} jours ouvrés`
