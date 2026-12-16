"use client"

import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import { retrieveCart } from "@lib/data/cart"
import { CART_UPDATED_EVENT } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import DeleteButton from "@modules/common/components/delete-button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { AnimatePresence, motion } from "motion/react"
import { useReducedMotion } from "@lib/hooks/use-reduced-motion"
import { usePathname } from "next/navigation"
import { Fragment, useEffect, useRef, useState } from "react"

const countItems = (cart?: HttpTypes.StoreCart | null) =>
  cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0

export type CartTriggerVariant = "default" | "editorial"

const CartDropdown = ({
  cart: serverCart,
  variant = "default",
}: {
  cart?: HttpTypes.StoreCart | null
  variant?: CartTriggerVariant
}) => {
  const reduceMotion = useReducedMotion()
  // Statically rendered pages can't read the cart cookie, so the cart is loaded in the browser.
  const [clientCart, setClientCart] = useState<HttpTypes.StoreCart | null>(null)
  const cartState = serverCart ?? clientCart
  const [activeTimer, setActiveTimer] = useState<NodeJS.Timeout | undefined>(
    undefined
  )
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false)

  const open = () => setCartDropdownOpen(true)
  const close = () => setCartDropdownOpen(false)

  const totalItems = countItems(cartState)

  // Prices are VAT included: the wines' total, as shown on each line.
  const subtotal = cartState?.item_total ?? 0
  const itemRef = useRef<number>(totalItems || 0)

  useEffect(() => {
    if (serverCart) {
      return
    }

    let isInitialLoad = true
    const load = () =>
      retrieveCart()
        .then((cart) => {
          if (isInitialLoad) {
            // Don't auto-open the dropdown for items that were already in the cart.
            itemRef.current = countItems(cart)
            isInitialLoad = false
          }
          setClientCart(cart)
        })
        .catch(() => {})

    load()
    window.addEventListener(CART_UPDATED_EVENT, load)
    return () => window.removeEventListener(CART_UPDATED_EVENT, load)
  }, [serverCart])

  const timedOpen = () => {
    open()

    const timer = setTimeout(close, 5000)

    setActiveTimer(timer)
  }

  const openAndCancel = () => {
    if (activeTimer) {
      clearTimeout(activeTimer)
    }

    open()
  }

  // Clean up the timer when the component unmounts
  useEffect(() => {
    return () => {
      if (activeTimer) {
        clearTimeout(activeTimer)
      }
    }
  }, [activeTimer])

  const pathname = usePathname()

  // open cart dropdown when modifying the cart items, but only if we're not on the cart page
  useEffect(() => {
    if (itemRef.current !== totalItems && !pathname.includes("/cart")) {
      timedOpen()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems])

  return (
    <div
      className="h-full z-50"
      onMouseEnter={openAndCancel}
      onMouseLeave={close}
    >
      <Popover className="relative h-full">
        {/* The link to the cart is the control; the preview opens on hover
            and after an addition. No button around it: a link inside a
            button is announced badly and focused twice. */}
        <div className="h-full">
          {variant === "editorial" ? (
            <LocalizedClientLink
              className="inline-flex items-baseline gap-x-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-encre-2 transition-colors hover:text-encre focus-visible:text-encre focus-visible:outline-none"
              href="/cart"
              data-testid="nav-cart-link"
              aria-label={`Panier, ${totalItems} article${
                totalItems > 1 ? "s" : ""
              }`}
            >
              <span>Panier</span>
              <span className="tabular-nums">
                (
                <span className="relative inline-flex overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={totalItems}
                      className="inline-block"
                      initial={reduceMotion ? false : { y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={
                        reduceMotion ? undefined : { y: "-100%", opacity: 0 }
                      }
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {totalItems}
                    </motion.span>
                  </AnimatePresence>
                </span>
                )
              </span>
            </LocalizedClientLink>
          ) : (
            <LocalizedClientLink
              className="hover:text-ui-fg-base"
              href="/cart"
              data-testid="nav-cart-link"
            >{`Cart (${totalItems})`}</LocalizedClientLink>
          )}
        </div>
        <Transition
          show={cartDropdownOpen}
          as={Fragment}
          enter="transition ease-out duration-200"
          enterFrom="opacity-0 translate-y-1"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-in duration-150"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-1"
        >
          <PopoverPanel
            static
            className="absolute right-0 top-[calc(100%+12px)] hidden w-[400px] border border-encre/80 bg-craie bg-grain font-text text-encre normal-case tracking-normal shadow-[0_18px_40px_-24px_rgba(29,42,58,0.45)] small:block"
            data-testid="nav-cart-dropdown"
          >
            <div className="flex items-baseline justify-between border-b border-pierre px-6 pb-4 pt-5">
              <h3 className="font-display text-[1.35rem]">Votre panier</h3>
              {totalItems > 0 && (
                <span className="text-[12px] tabular-nums text-encre-2">
                  {totalItems} bouteille{totalItems > 1 ? "s" : ""}
                </span>
              )}
            </div>
            {cartState && cartState.items?.length ? (
              <>
                <ul className="no-scrollbar max-h-[360px] overflow-y-auto px-6">
                  {[...cartState.items]
                    .sort((a, b) =>
                      (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                    )
                    .map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-x-4 border-b border-pierre py-4 last:border-b-0"
                        data-testid="cart-item"
                      >
                        <div className="min-w-0">
                          <LocalizedClientLink
                            href={`/products/${item.product_handle}`}
                            className="block truncate font-display text-[1.1rem] leading-snug transition-colors hover:text-brique"
                            data-testid="product-link"
                          >
                            {item.product_title}
                          </LocalizedClientLink>
                          <p
                            className="mt-0.5 text-[13px] text-encre-2"
                            data-testid="cart-item-quantity"
                            data-value={item.quantity}
                          >
                            {item.variant?.title} · × {item.quantity}
                          </p>
                          <DeleteButton
                            id={item.id}
                            className="mt-1.5"
                            data-testid="cart-item-remove-button"
                          >
                            Retirer
                          </DeleteButton>
                        </div>
                        <span className="shrink-0 text-[14px] tabular-nums">
                          {convertToLocale({
                            amount: item.total ?? 0,
                            currency_code: cartState.currency_code,
                            locale: "fr-FR",
                          })}
                        </span>
                      </li>
                    ))}
                </ul>
                <div className="border-t border-encre/80 px-6 pb-6 pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
                      Sous-total
                    </span>
                    <span
                      className="font-display text-[1.35rem] tabular-nums"
                      data-testid="cart-subtotal"
                      data-value={subtotal}
                    >
                      {convertToLocale({
                        amount: subtotal,
                        currency_code: cartState.currency_code,
                        locale: "fr-FR",
                      })}
                    </span>
                  </div>
                  <LocalizedClientLink
                    href="/cart"
                    className="mt-4 flex h-12 w-full items-center justify-center bg-encre text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique"
                    data-testid="go-to-cart-button"
                  >
                    Voir le panier
                  </LocalizedClientLink>
                </div>
              </>
            ) : (
              <div className="px-6 pb-6 pt-8">
                <p className="font-display text-[1.15rem] italic text-encre-2">
                  Votre panier est vide.
                </p>
                <LocalizedClientLink
                  href="/store"
                  onClick={close}
                  className="mt-5 flex h-12 w-full items-center justify-center border border-encre text-[12px] font-semibold uppercase tracking-[0.16em] text-encre transition-colors hover:border-brique hover:text-brique"
                >
                  Découvrir les vins
                </LocalizedClientLink>
              </div>
            )}
          </PopoverPanel>
        </Transition>
      </Popover>
    </div>
  )
}

export default CartDropdown
