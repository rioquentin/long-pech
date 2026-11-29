"use client"

import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  totals: {
    currency_code: string
    total?: number | null
    tax_total?: number | null
    item_total?: number | null
    original_item_total?: number | null
    shipping_total?: number | null
    discount_total?: number | null
    shipping_methods?: unknown[] | null
  }
}

/**
 * Totals of a cart or an order. Prices are VAT included (France region): the
 * wines before discount, the discount, delivery, the total, and the VAT it
 * contains.
 */
const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const {
    currency_code,
    total,
    tax_total,
    item_total,
    original_item_total,
    shipping_total,
    discount_total,
    shipping_methods,
  } = totals
  const money = (amount?: number | null) =>
    convertToLocale({ amount: amount ?? 0, currency_code, locale: "fr-FR" })
  const shippingChosen = (shipping_methods?.length ?? 0) > 0
  const wines = original_item_total ?? item_total

  return (
    <div className="font-text">
      <dl className="space-y-2.5 text-[14.5px] text-encre-2">
        <div className="flex items-baseline justify-between">
          <dt>Vins</dt>
          <dd
            className="tabular-nums text-encre"
            data-testid="cart-subtotal"
            data-value={wines || 0}
          >
            {money(wines)}
          </dd>
        </div>
        {!!discount_total && (
          <div className="flex items-baseline justify-between">
            <dt>Remise</dt>
            <dd
              className="tabular-nums text-brique"
              data-testid="cart-discount"
              data-value={discount_total}
            >
              − {money(discount_total)}
            </dd>
          </div>
        )}
        <div className="flex items-baseline justify-between">
          <dt>Livraison</dt>
          <dd
            className="tabular-nums text-encre"
            data-testid="cart-shipping"
            data-value={shipping_total || 0}
          >
            {shippingChosen ? money(shipping_total) : "À l'étape suivante"}
          </dd>
        </div>
      </dl>
      <div className="mt-5 flex items-baseline justify-between border-t border-encre/80 pt-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
          Total TTC
        </span>
        <span
          className="font-display text-[1.75rem] tabular-nums text-encre"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {money(total)}
        </span>
      </div>
      <p
        className="mt-1 text-right text-[12.5px] tabular-nums text-encre-2"
        data-testid="cart-taxes"
        data-value={tax_total || 0}
      >
        dont TVA {money(tax_total)}
      </p>
    </div>
  )
}

export default CartTotals
