"use client"

import { setShippingMethod } from "@lib/data/cart"
import { calculatePriceForShippingOption } from "@lib/data/fulfillment"
import { DOMAIN_CONTACT } from "@lib/domain"
import { convertToLocale } from "@lib/util/money"
import {
  FREE_SHIPPING_FROM_BOTTLES,
  HOME_DELIVERY_DELAY,
  PICKUP_DELAY,
} from "@lib/util/shipping"
import { HttpTypes } from "@medusajs/types"
import SiteButton from "@modules/common/components/site-button"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

import ErrorMessage from "../error-message"
import CheckoutStep from "../step"

type ShippingOption = HttpTypes.StoreCartShippingOption

/** Pickup options belong to a fulfillment set of type "pickup". */
const isPickup = (option: ShippingOption) =>
  (
    option as ShippingOption & {
      service_zone?: { fulfillment_set?: { type?: string } }
    }
  ).service_zone?.fulfillment_set?.type === "pickup"

const describe = (option: ShippingOption) =>
  isPickup(option)
    ? `Au domaine, ${DOMAIN_CONTACT.street}, ${DOMAIN_CONTACT.city}. Prête sous ${PICKUP_DELAY} : nous vous prévenons par e-mail.`
    : `Livrée chez vous en ${HOME_DELIVERY_DELAY}, par un transporteur spécialisé vin, en cartons protégés. Offerte dès ${FREE_SHIPPING_FROM_BOTTLES} bouteilles.`

/** Step 2: home delivery (calculated price) or pickup at the domain. */
const Shipping = ({
  cart,
  availableShippingMethods,
}: {
  cart: HttpTypes.StoreCart
  availableShippingMethods: ShippingOption[] | null
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const isOpen = searchParams.get("step") === "delivery"
  const chosen = cart.shipping_methods?.at(-1)

  const [selectedId, setSelectedId] = useState<string | null>(
    chosen?.shipping_option_id ?? null
  )
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Price of each calculated option; null when it cannot be delivered.
  const [calculated, setCalculated] = useState<Record<string, number | null>>(
    {}
  )

  const options = [...(availableShippingMethods ?? [])].sort(
    (a, b) => Number(isPickup(a)) - Number(isPickup(b))
  )
  const calculatedIds = options
    .filter((option) => option.price_type === "calculated")
    .map((option) => option.id)
    .join(",")

  useEffect(() => {
    if (!isOpen || !calculatedIds) {
      return
    }
    let cancelled = false
    Promise.all(
      calculatedIds.split(",").map(async (id) => {
        const priced = await calculatePriceForShippingOption(id, cart.id)
        return [id, priced?.amount ?? null] as const
      })
    ).then((entries) => {
      if (!cancelled) {
        setCalculated(Object.fromEntries(entries))
      }
    })
    return () => {
      cancelled = true
    }
  }, [isOpen, calculatedIds, cart.id, cart.shipping_address?.postal_code])

  const priceOf = (option: ShippingOption) =>
    option.price_type === "calculated" ? calculated[option.id] : option.amount

  const choose = async (id: string) => {
    const previous = selectedId
    setSelectedId(id)
    setError(null)
    setIsSaving(true)
    await setShippingMethod({ cartId: cart.id, shippingMethodId: id })
      .catch((err: Error) => {
        setSelectedId(previous)
        setError(err.message)
      })
      .finally(() => setIsSaving(false))
  }

  const money = (amount: number, pickup = false) =>
    amount === 0
      ? pickup
        ? "Gratuit"
        : "Offerte"
      : convertToLocale({
          amount,
          currency_code: cart.currency_code,
          locale: "fr-FR",
        })

  return (
    <CheckoutStep
      step="delivery"
      number={2}
      title="Livraison"
      state={isOpen ? "open" : chosen ? "done" : "todo"}
      summary={
        chosen && (
          <p data-testid="delivery-summary">
            <span className="text-encre">{chosen.name}</span>
            {" · "}
            {money(
              chosen.amount ?? 0,
              options.some(
                (o) => o.id === chosen.shipping_option_id && isPickup(o)
              )
            )}
          </p>
        )
      }
    >
      <fieldset data-testid="delivery-options-container">
        <legend className="sr-only">Mode de livraison</legend>
        <div className="flex flex-col gap-3">
          {options.map((option) => {
            const price = priceOf(option)
            const loading =
              option.price_type === "calculated" && !(option.id in calculated)
            const unavailable =
              (!loading && price == null) || !!option.insufficient_inventory
            const checked = selectedId === option.id

            return (
              <label
                key={option.id}
                className={
                  "flex gap-4 border px-5 py-4 font-text transition-colors " +
                  (unavailable
                    ? "cursor-not-allowed border-pierre opacity-60"
                    : checked
                    ? "cursor-pointer border-encre bg-calcaire/60"
                    : "cursor-pointer border-pierre hover:border-encre/50")
                }
                data-testid="delivery-option-radio"
              >
                <input
                  type="radio"
                  name="shipping_option"
                  value={option.id}
                  checked={checked}
                  disabled={unavailable || isSaving}
                  onChange={() => choose(option.id)}
                  className="mt-1 size-4 shrink-0 accent-encre"
                />
                <span className="flex-1">
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="text-[16px] font-semibold text-encre">
                      {option.name}
                    </span>
                    <span className="tabular-nums text-[15px] text-encre">
                      {loading
                        ? "…"
                        : price == null
                        ? "—"
                        : money(price, isPickup(option))}
                    </span>
                  </span>
                  <span className="mt-1 block text-[13px] leading-relaxed text-encre-2">
                    {unavailable && !isPickup(option)
                      ? "Le domaine ne livre pas la Corse. Le retrait au domaine reste possible."
                      : describe(option)}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="mt-8">
        <SiteButton
          onClick={() =>
            router.push(`${pathname}?step=payment`, { scroll: false })
          }
          isLoading={isSaving}
          disabled={!chosen || chosen.shipping_option_id !== selectedId}
          data-testid="submit-delivery-option-button"
        >
          Continuer vers le paiement
        </SiteButton>
        <ErrorMessage
          error={error}
          data-testid="delivery-option-error-message"
        />
      </div>
    </CheckoutStep>
  )
}

export default Shipping
