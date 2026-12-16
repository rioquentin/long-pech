import type { WineColor } from "@lib/data/cuvees"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import EmptyCartMessage from "../components/empty-cart-message"
import ItemsTemplate from "./items"
import Summary from "./summary"

const bottleCount = (cart: HttpTypes.StoreCart) =>
  (cart.items ?? []).reduce((sum, item) => sum + item.quantity, 0)

/**
 * Cart page: the wines on the left, the totals and the way to checkout on the
 * right, kept in view on desktop.
 */
const CartTemplate = ({
  cart,
  customer,
  colors,
  homeDelivery,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
  /** Colour of each cuvée in the catalogue, by product handle. */
  colors: Record<string, WineColor>
  /** Home delivery price for this cart, if it can be priced. */
  homeDelivery: number | null
}) => {
  if (!cart?.items?.length) {
    return <EmptyCartMessage />
  }
  const bottles = bottleCount(cart)

  return (
    <article
      className="bg-craie bg-grain font-text text-encre"
      data-testid="cart-container"
    >
      <div className="content-container pb-28 pt-12 lg:pb-40 lg:pt-20">
        <header className="flex flex-col gap-y-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              Votre panier
            </p>
            <h1 className="mt-5 font-display text-[2.6rem] leading-[1.04] lg:text-[3.5rem]">
              {bottles} bouteille{bottles > 1 ? "s" : ""}
            </h1>
          </div>
          {!customer && (
            <p className="text-[14px] text-encre-2">
              Vous avez un compte ?{" "}
              <LocalizedClientLink
                href="/account"
                className="text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
                data-testid="sign-in-button"
              >
                Se connecter
              </LocalizedClientLink>
            </p>
          )}
        </header>

        <div className="mt-12 grid gap-y-14 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-7">
            <ItemsTemplate cart={cart} colors={colors} />
            <LocalizedClientLink
              href="/store"
              className="mt-8 inline-block text-[12px] font-semibold uppercase tracking-[0.14em] text-encre-2 transition-colors hover:text-brique"
            >
              ← Continuer vos achats
            </LocalizedClientLink>
          </div>
          {cart.region && (
            <div className="lg:col-span-4 lg:col-start-9">
              <div className="lg:sticky lg:top-28">
                <Summary
                  bottles={bottles}
                  cart={cart}
                  homeDelivery={homeDelivery}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default CartTemplate
