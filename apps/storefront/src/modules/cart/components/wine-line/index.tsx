"use client"

import { Minus, Plus } from "lucide-react"
import { useState } from "react"

import { deleteLineItem, updateLineItem } from "@lib/data/cart"
import type { WineColor } from "@lib/data/cuvees"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { WINE_COLOR_STYLES } from "@lib/util/wine"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const MAX_BOTTLES = 60

/**
 * One wine in the cart: colour, cuvée, vintage and format, price per bottle,
 * quantity in bottles, line total, and a link to remove it.
 */
export default function WineLine({
  item,
  currencyCode,
  color,
}: {
  item: HttpTypes.StoreCartLineItem
  currencyCode: string
  /** Colour of the cuvée, when known. */
  color?: WineColor
}) {
  const [pending, setPending] = useState<"quantity" | "remove" | null>(null)
  const [error, setError] = useState<string | null>(null)

  const money = (amount: number) =>
    convertToLocale({ amount, currency_code: currencyCode, locale: "fr-FR" })
  const unitPrice = (item.total ?? 0) / item.quantity
  const style = color ? WINE_COLOR_STYLES[color] : null

  const changeQuantity = async (quantity: number) => {
    setError(null)
    setPending("quantity")
    await updateLineItem({ lineId: item.id, quantity })
      .then(notifyCartUpdated)
      .catch((err: Error) => setError(err.message))
    setPending(null)
  }

  const remove = async () => {
    setError(null)
    setPending("remove")
    await deleteLineItem(item.id)
      .then(notifyCartUpdated)
      .catch((err: Error) => {
        setError(err.message)
        setPending(null)
      })
  }

  return (
    <li
      className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-4 border-b border-pierre py-7 sm:grid-cols-[1fr_auto_7rem] sm:items-center"
      data-testid="product-row"
    >
      <div>
        <p className="flex items-center gap-x-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
          {style && (
            <>
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full ring-1 ring-encre/15"
                style={{ backgroundColor: style.swatch }}
              />
              {style.label}
            </>
          )}
        </p>
        <LocalizedClientLink
          href={`/products/${item.product_handle}`}
          className="mt-1.5 block font-display text-[1.45rem] leading-tight text-encre transition-colors hover:text-brique"
          data-testid="product-title"
        >
          {item.product_title}
        </LocalizedClientLink>
        <p className="mt-1 text-[14px] text-encre-2">
          {item.variant?.title} · {money(unitPrice)} la bouteille
        </p>
        <button
          type="button"
          onClick={remove}
          disabled={pending !== null}
          className="mt-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-encre-2 underline-offset-4 transition-colors hover:text-brique hover:underline disabled:opacity-50"
          data-testid="product-delete-button"
        >
          {pending === "remove" ? "Retrait…" : "Retirer"}
        </button>
        {error && <p className="mt-2 text-[13px] text-brique">{error}</p>}
      </div>

      <div
        className="flex items-center self-start border border-pierre sm:self-center"
        role="group"
        aria-label={`Nombre de bouteilles de ${item.product_title}`}
      >
        <button
          type="button"
          onClick={() => changeQuantity(item.quantity - 1)}
          disabled={pending !== null || item.quantity <= 1}
          aria-label="Une bouteille de moins"
          className="grid size-10 place-items-center text-encre transition-colors hover:bg-calcaire disabled:text-encre-2/40 disabled:hover:bg-transparent"
        >
          <Minus className="size-3.5" strokeWidth={1.75} />
        </button>
        <output
          aria-live="polite"
          className="w-10 text-center text-[15px] tabular-nums text-encre"
          data-testid="product-quantity"
        >
          {item.quantity}
        </output>
        <button
          type="button"
          onClick={() => changeQuantity(item.quantity + 1)}
          disabled={pending !== null || item.quantity >= MAX_BOTTLES}
          aria-label="Une bouteille de plus"
          className="grid size-10 place-items-center text-encre transition-colors hover:bg-calcaire disabled:text-encre-2/40 disabled:hover:bg-transparent"
        >
          <Plus className="size-3.5" strokeWidth={1.75} />
        </button>
      </div>

      <p
        className="col-span-2 text-right font-display text-[1.35rem] tabular-nums text-encre sm:col-span-1"
        data-testid="product-price"
      >
        {money(item.total ?? 0)}
      </p>
    </li>
  )
}
