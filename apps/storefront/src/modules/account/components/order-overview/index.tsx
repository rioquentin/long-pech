"use client"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import OrderCard from "../order-card"

/** The customer's orders, or an invitation to discover the wines. */
const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders?.length) {
    return (
      <div className="flex w-full flex-col gap-y-8">
        {orders.map((o) => (
          <div
            key={o.id}
            className="border-b border-pierre pb-8 last:border-none last:pb-0"
          >
            <OrderCard order={o} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div data-testid="no-orders-container">
      <p className="font-display text-[1.2rem] italic text-encre-2">
        Pas encore de commande.
      </p>
      <LocalizedClientLink
        href="/store"
        className="mt-6 inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique"
        data-testid="continue-shopping-button"
      >
        Découvrir les vins
      </LocalizedClientLink>
    </div>
  )
}

export default OrderOverview
