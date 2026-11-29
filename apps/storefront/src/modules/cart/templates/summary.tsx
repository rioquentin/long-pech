"use client"

import { HttpTypes } from "@medusajs/types"
import CartTotals from "@modules/common/components/cart-totals"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import PromoCode from "../components/promo-code"

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

/** Totals, promotion code and the way to checkout. */
const Summary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const step = getCheckoutStep(cart)

  return (
    <div>
      <div className="border border-encre/80 bg-craie px-6 pb-6 pt-7">
        <h2 className="font-display text-[1.6rem]">Récapitulatif</h2>
        <div className="mt-6">
          <CartTotals totals={cart} />
        </div>
        <div className="mt-6 border-t border-pierre pt-5">
          <PromoCode cart={cart} />
        </div>
      </div>
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        className="flex h-14 w-full items-center justify-center bg-encre text-[12px] font-semibold uppercase tracking-[0.18em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre"
        data-testid="checkout-button"
      >
        Passer commande
      </LocalizedClientLink>
      <p className="mt-4 text-[12px] leading-relaxed text-encre-2">
        L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer avec
        modération. Vente interdite aux mineurs.
      </p>
    </div>
  )
}

export default Summary
