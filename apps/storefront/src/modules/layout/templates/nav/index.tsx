import { Suspense } from "react"

import CartButton from "@modules/layout/components/cart-button"
import DesktopNav from "@modules/layout/components/desktop-nav"
import MobileNav from "@modules/layout/components/mobile-nav"
import Search from "@modules/layout/components/search"

/** Site navigation: the editorial bar from `lg`, the mobile bar below. */
export default async function Nav() {
  return (
    <>
      <DesktopNav
        search={<Search label="Rechercher" />}
        cart={
          <Suspense fallback={<span>Panier (0)</span>}>
            <CartButton variant="editorial" />
          </Suspense>
        }
      />
      <MobileNav
        cart={
          <Suspense fallback={<span>Panier (0)</span>}>
            <CartButton variant="editorial" />
          </Suspense>
        }
      />
    </>
  )
}
