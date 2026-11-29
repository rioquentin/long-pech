"use client"

import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
    shipping_methods?: unknown[] | null
  }
}

/** Totals of a cart or an order: wines, delivery, discount, VAT, total. */
const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const {
    currency_code,
    total,
    tax_total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
    shipping_methods,
  } = totals
  const money = (amount?: number | null) =>
    convertToLocale({ amount: amount ?? 0, currency_code, locale: "fr-FR" })
  const shippingChosen = (shipping_methods?.length ?? 0) > 0

  return (
    <div className="font-text">
      <dl className="space-y-2.5 text-[14.5px] text-encre-2">
        <div className="flex items-baseline justify-between">
          <dt>Vins</dt>
          <dd
            className="tabular-nums text-encre"
            data-testid="cart-subtotal"
            data-value={item_subtotal || 0}
          >
            {money(item_subtotal)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt>Livraison</dt>
          <dd
            className="tabular-nums text-encre"
            data-testid="cart-shipping"
            data-value={shipping_subtotal || 0}
          >
            {shippingChosen ? money(shipping_subtotal) : "À l'étape suivante"}
          </dd>
        </div>
        {!!discount_subtotal && (
          <div className="flex items-baseline justify-between">
            <dt>Remise</dt>
            <dd
              className="tabular-nums text-brique"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              − {money(discount_subtotal)}
            </dd>
          </div>
        )}
        <div className="flex items-baseline justify-between">
          <dt>TVA</dt>
          <dd
            className="tabular-nums"
            data-testid="cart-taxes"
            data-value={tax_total || 0}
          >
            {money(tax_total)}
          </dd>
        </div>
      </dl>
      <div className="mt-5 flex items-baseline justify-between border-t border-encre/80 pt-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
          Total
        </span>
        <span
          className="font-display text-[1.75rem] tabular-nums text-encre"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {money(total)}
        </span>
      </div>
    </div>
  )
}

export default CartTotals
