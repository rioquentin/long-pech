"use client"

import {
  FREE_SHIPPING_FROM_BOTTLES,
  HOME_DELIVERY_DELAY,
} from "@lib/util/shipping"
import { convertToLocale } from "@lib/util/money"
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

/**
 * Totals, delivery estimate, promotion code and the way to checkout. Until a
 * delivery method is chosen, the price of home delivery for these bottles is
 * shown under the totals.
 */
const Summary = ({
  cart,
  bottles,
  homeDelivery,
}: {
  cart: HttpTypes.StoreCart
  /** Bottles in the cart, as counted in the page title. */
  bottles: number
  homeDelivery: number | null
}) => {
  const step = getCheckoutStep(cart)
  const showEstimate = !cart.shipping_methods?.length
  // Bottles still needed for free home delivery, when it is not free yet.
  const toFreeDelivery =
    homeDelivery != null && homeDelivery > 0
      ? Math.max(0, FREE_SHIPPING_FROM_BOTTLES - bottles)
      : 0

  return (
    <div>
      <div className="border border-encre/80 bg-craie px-6 pb-6 pt-7">
        <h2 className="font-display text-[1.6rem]">Récapitulatif</h2>
        <div className="mt-6">
          <CartTotals totals={cart} />
        </div>
        {showEstimate && (
          <div className="mt-5 border-t border-pierre pt-4 text-[13px] leading-relaxed text-encre-2">
            {homeDelivery != null && (
              <p className="flex justify-between gap-4 text-encre">
                <span>Estimation, livraison à domicile</span>
                <span className="tabular-nums">
                  {homeDelivery === 0
                    ? "Offerte"
                    : convertToLocale({
                        amount: homeDelivery,
                        currency_code: cart.currency_code,
                        locale: "fr-FR",
                      })}
                </span>
              </p>
            )}
            {toFreeDelivery > 0 && (
              <p
                className="mt-1 font-semibold text-brique"
                data-testid="free-delivery-nudge"
              >
                Plus que {toFreeDelivery} bouteille
                {toFreeDelivery > 1 ? "s" : ""} pour la livraison offerte.
              </p>
            )}
            <p className="mt-1">
              Livrée en {HOME_DELIVERY_DELAY}, offerte dès{" "}
              {FREE_SHIPPING_FROM_BOTTLES} bouteilles. Retrait au domaine
              gratuit.
            </p>
          </div>
        )}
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
