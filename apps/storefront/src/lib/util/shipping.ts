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
export const FREE_SHIPPING_FROM_BOTTLES = 24
