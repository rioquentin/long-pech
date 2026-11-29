"use client"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import ShippingDetails from "@modules/order/components/shipping-details"
import React from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({
  order,
}) => {
  return (
    <div className="flex flex-col gap-y-4 font-text">
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-encre/80 pb-8">
        <h1 className="font-display text-[2.2rem] leading-tight lg:text-[2.6rem]">
          Détail de la commande
        </h1>
        <LocalizedClientLink
          href="/account/orders"
          className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.14em] text-encre-2 transition-colors hover:text-brique"
          data-testid="back-to-overview-button"
        >
          ← Retour aux commandes
        </LocalizedClientLink>
      </div>
      <div
        className="flex w-full flex-col gap-8"
        data-testid="order-details-container"
      >
        <OrderDetails order={order} showStatus />
        <Items order={order} />
        <ShippingDetails order={order} />
        <OrderSummary order={order} />
        <Help />
      </div>
    </div>
  )
}

export default OrderDetailsTemplate
