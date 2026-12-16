"use client"

import { Minus, Plus } from "lucide-react"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useState, type FormEvent } from "react"

import { addToCart } from "@lib/data/cart"
import {
  CARTON_SIZES,
  discountPercent,
  tierFor,
  type CartonTier,
} from "@lib/util/carton"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { isVariantInStock } from "@lib/util/inventory"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import { useWineSelection } from "./selection"

const MAX_BOTTLES = 60

/** The vintage first, then the format, whatever order they were created in. */
const OPTION_ORDER = ["Millésime", "Format"]

type OptionKeymap = Record<string, string>

const keymapOf = (variant: HttpTypes.StoreProductVariant | undefined) =>
  Object.fromEntries(
    (variant?.options ?? []).flatMap((value) =>
      value.option_id ? [[value.option_id, value.value]] : []
    )
  ) as OptionKeymap

const sameOptions = (a: OptionKeymap, b: OptionKeymap) =>
  Object.keys(a).length === Object.keys(b).length &&
  Object.entries(a).every(([key, value]) => b[key] === value)

/** Below this many bottles left, the page says how many remain. */
const LOW_STOCK = 12

/** Bottles that can be bought: the stock when Medusa tracks it. */
const availableOf = (variant: HttpTypes.StoreProductVariant | undefined) =>
  !variant
    ? 0
    : variant.manage_inventory && !variant.allow_backorder
    ? Math.max(0, variant.inventory_quantity ?? 0)
    : Infinity

const defaultVariant = (product: HttpTypes.StoreProduct) =>
  product.variants?.find(isVariantInStock) ?? product.variants?.[0]

/**
 * Purchase block of a cuvée: vintage and format, carton (1, 3, 6 or 12
 * bottles, cheaper per bottle as it grows), quantity in bottles, add to cart.
 * The price shown is the cart's: the tier for the chosen quantity. Posts to
 * the cart route without JavaScript.
 */
export default function WinePurchase({
  product,
  variantYears,
  variantTiers,
}: {
  product: HttpTypes.StoreProduct
  variantYears: Record<string, number | null>
  variantTiers: Record<string, CartonTier[]>
}) {
  const countryCode = useParams().countryCode as string
  const { setYear } = useWineSelection()
  const [selected, setSelected] = useState(() =>
    keymapOf(defaultVariant(product))
  )
  const [quantity, setQuantity] = useState(1)
  const [status, setStatus] = useState<"idle" | "adding" | "added">("idle")
  const [error, setError] = useState<string | null>(null)
  // Bottles just added, kept on screen with the way to the cart.
  const [justAdded, setJustAdded] = useState(0)

  const options = useMemo(
    () =>
      [...(product.options ?? [])].sort(
        (a, b) =>
          OPTION_ORDER.indexOf(a.title ?? "") -
          OPTION_ORDER.indexOf(b.title ?? "")
      ),
    [product.options]
  )
  const variant = product.variants?.find((candidate) =>
    sameOptions(keymapOf(candidate), selected)
  )
  const price = variant?.calculated_price
  const basePrice =
    price?.calculated_amount != null && price.currency_code
      ? price.calculated_amount
      : null
  const tiers = variant ? variantTiers[variant.id] ?? [] : []
  const unitPrice =
    basePrice == null ? null : tierFor(tiers, quantity)?.amount ?? basePrice
  const discount =
    unitPrice != null && basePrice != null
      ? discountPercent(unitPrice, basePrice)
      : 0
  const currency = price?.currency_code ?? ""
  const inStock = isVariantInStock(variant)
  const available = availableOf(variant)
  const maxBottles = Math.max(1, Math.min(MAX_BOTTLES, available))
  const canBuy = !!variant && unitPrice != null && inStock

  useEffect(() => {
    if (status !== "added") {
      return
    }
    const timer = setTimeout(() => setStatus("idle"), 2500)
    return () => clearTimeout(timer)
  }, [status])

  const choose = (optionId: string, value: string) => {
    const next = { ...selected, [optionId]: value }
    setSelected(next)
    setError(null)
    setJustAdded(0)
    const match = product.variants?.find((candidate) =>
      sameOptions(keymapOf(candidate), next)
    )
    if (match) {
      setYear(variantYears[match.id] ?? null)
      // Never more than this wine has in stock.
      const limit = Math.max(1, Math.min(MAX_BOTTLES, availableOf(match)))
      setQuantity((count) => Math.min(count, limit))
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canBuy || !variant) {
      return
    }
    setStatus("adding")
    setError(null)
    try {
      await addToCart({ variantId: variant.id, quantity, countryCode })
      notifyCartUpdated()
      setStatus("added")
      setJustAdded(quantity)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Le vin n'a pas pu être ajouté au panier. Réessayez."
      )
      setStatus("idle")
    }
  }

  const money = (amount: number) =>
    convertToLocale({ amount, currency_code: currency, locale: "fr-FR" })

  const buttonLabel = !variant
    ? "Combinaison indisponible"
    : unitPrice == null
    ? "Bientôt en vente"
    : !inStock
    ? "Épuisé"
    : status === "adding"
    ? "Ajout…"
    : status === "added"
    ? "Ajouté au panier"
    : "Ajouter au panier"

  return (
    <form
      method="post"
      action={`/${countryCode}/cart/add`}
      onSubmit={handleSubmit}
      className="border border-encre/80 bg-craie"
    >
      <input type="hidden" name="product_id" value={product.id} />
      <input type="hidden" name="variant_id" value={variant?.id ?? ""} />
      {/* Carton sizes post their own radio; other quantities this field. */}
      {!(CARTON_SIZES as readonly number[]).includes(quantity) && (
        <input type="hidden" name="quantity" value={quantity} />
      )}

      <div className="divide-y divide-pierre">
        {options.map((option) => (
          <fieldset
            key={option.id}
            className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4"
          >
            <legend className="float-left w-24 text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
              {option.title}
            </legend>
            <div className="flex flex-wrap gap-2">
              {(option.values ?? []).map((value) => {
                const active = selected[option.id] === value.value
                return (
                  <label
                    key={value.id}
                    className={`cursor-pointer border px-3.5 py-1.5 text-[14px] tabular-nums transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-encre ${
                      active
                        ? "border-encre bg-encre text-craie"
                        : "border-pierre text-encre hover:border-encre"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`options[${option.id}]`}
                      value={value.value}
                      checked={active}
                      onChange={() => choose(option.id, value.value)}
                      className="sr-only"
                    />
                    {value.value}
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}

        <fieldset className="px-6 py-4">
          <legend className="float-left mb-3 w-full text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
            Carton
          </legend>
          <div className="clear-left grid grid-cols-4 gap-2">
            {CARTON_SIZES.map((size) => {
              const active = quantity === size
              const tooMany = size > available
              const sizePrice =
                basePrice == null
                  ? null
                  : tierFor(tiers, size)?.amount ?? basePrice
              const sizeDiscount =
                sizePrice != null && basePrice != null
                  ? discountPercent(sizePrice, basePrice)
                  : 0
              return (
                <label
                  key={size}
                  className={`flex flex-col items-center border px-1 pb-2 pt-2.5 text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-encre ${
                    active
                      ? "border-encre bg-encre text-craie"
                      : tooMany
                      ? "cursor-not-allowed border-pierre text-encre/35"
                      : "cursor-pointer border-pierre text-encre hover:border-encre"
                  }`}
                  title={tooMany ? "Pas assez en stock" : undefined}
                >
                  <input
                    type="radio"
                    name="quantity"
                    value={size}
                    checked={active}
                    disabled={tooMany}
                    onChange={() => setQuantity(size)}
                    className="sr-only"
                  />
                  <span className="font-display text-[1.375rem] leading-none tabular-nums">
                    {size}
                  </span>
                  <span
                    className={`mt-1 text-[11px] ${
                      active ? "text-craie/75" : "text-encre-2"
                    }`}
                  >
                    {size > 1 ? "bouteilles" : "bouteille"}
                  </span>
                  <span
                    className={`mt-1.5 text-[11.5px] font-semibold tabular-nums ${
                      sizeDiscount === 0
                        ? "text-transparent"
                        : active
                        ? "text-craie"
                        : tooMany
                        ? "text-encre/35"
                        : "text-brique"
                    }`}
                    aria-hidden={sizeDiscount === 0}
                  >
                    {sizeDiscount > 0 ? `−${sizeDiscount} %` : "·"}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex items-end justify-between gap-6 px-6 py-5">
          <div>
            <p className="flex items-baseline gap-x-2.5 whitespace-nowrap">
              <span className="font-display text-[1.5rem] leading-none tabular-nums text-encre sm:text-[1.75rem]">
                {unitPrice != null ? money(unitPrice) : "Prix à venir"}
              </span>
              {discount > 0 && basePrice != null && (
                <s className="text-[14px] tabular-nums text-encre-2">
                  <span className="sr-only">au lieu de </span>
                  {money(basePrice)}
                </s>
              )}
            </p>
            <p className="mt-2 text-[12px] text-encre-2">
              {unitPrice != null
                ? quantity > 1
                  ? `la bouteille · ${money(
                      unitPrice * quantity
                    )} les ${quantity}`
                  : "la bouteille"
                : "Vente en ligne prochainement."}
            </p>
          </div>

          <div
            className="flex items-center border border-pierre"
            role="group"
            aria-label="Nombre de bouteilles"
          >
            <button
              type="button"
              onClick={() => setQuantity((count) => Math.max(1, count - 1))}
              disabled={quantity <= 1}
              aria-label="Une bouteille de moins"
              className="grid size-10 place-items-center text-encre transition-colors hover:bg-calcaire disabled:text-encre-2/40 disabled:hover:bg-transparent"
            >
              <Minus className="size-3.5" strokeWidth={1.75} />
            </button>
            <output
              aria-live="polite"
              className="w-10 text-center text-[15px] tabular-nums text-encre"
            >
              {quantity}
            </output>
            <button
              type="button"
              onClick={() =>
                setQuantity((count) => Math.min(maxBottles, count + 1))
              }
              disabled={quantity >= maxBottles}
              aria-label="Une bouteille de plus"
              className="grid size-10 place-items-center text-encre transition-colors hover:bg-calcaire disabled:text-encre-2/40 disabled:hover:bg-transparent"
            >
              <Plus className="size-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={!canBuy || status === "adding"}
        className="flex h-14 w-full items-center justify-center bg-encre text-[12px] font-semibold uppercase tracking-[0.18em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre disabled:cursor-not-allowed disabled:bg-encre/35 disabled:hover:bg-encre/35"
      >
        {buttonLabel}
      </button>
      <p
        aria-live="polite"
        className={
          justAdded
            ? "border-t border-pierre px-6 py-3 text-[13px] text-encre"
            : "sr-only"
        }
      >
        {justAdded > 0 && (
          <>
            {justAdded} bouteille{justAdded > 1 ? "s" : ""} ajoutée
            {justAdded > 1 ? "s" : ""} au panier.{" "}
            <LocalizedClientLink
              href="/cart"
              className="font-semibold underline decoration-pierre underline-offset-4 hover:text-brique"
              data-testid="go-to-cart"
            >
              Voir le panier
            </LocalizedClientLink>
          </>
        )}
      </p>
      {(error || (inStock && available <= LOW_STOCK)) && (
        <p
          role={error ? "alert" : undefined}
          className="border-t border-pierre px-6 py-3 text-[13px] text-brique"
        >
          {error ??
            `Plus que ${available} bouteille${
              available > 1 ? "s" : ""
            } de ce vin en stock.`}
        </p>
      )}
    </form>
  )
}
