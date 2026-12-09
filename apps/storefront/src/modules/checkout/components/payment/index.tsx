"use client"

import { getPaymentInfo, isManual, isStripeLike } from "@lib/constants"
import { initiatePaymentSession } from "@lib/data/cart"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { PaymentElement } from "@stripe/react-stripe-js"
import { useSearchParams } from "next/navigation"
import { useContext, useEffect, useRef, useState } from "react"

import ErrorMessage from "../error-message"
import PaymentButton from "../payment-button"
import { StripeContext } from "../payment-wrapper/stripe-wrapper"
import CheckoutStep from "../step"

/**
 * Step 3: the payment method, the card form (Stripe), the two confirmations
 * the law asks for (18 or older, terms of sale), then "Commander et payer".
 */
const Payment = ({
  cart,
  availablePaymentMethods,
}: {
  cart: HttpTypes.StoreCart
  availablePaymentMethods: { id: string }[]
}) => {
  const searchParams = useSearchParams()
  const isOpen = searchParams.get("step") === "payment"
  const stripeReady = useContext(StripeContext)

  const activeSession = cart.payment_collection?.payment_sessions?.find(
    (session) => session.status === "pending"
  )
  const [selected, setSelected] = useState(
    activeSession?.provider_id ??
      (availablePaymentMethods.length === 1
        ? availablePaymentMethods[0].id
        : "")
  )
  const [error, setError] = useState<string | null>(null)
  const [cardComplete, setCardComplete] = useState(false)
  const [isAdult, setIsAdult] = useState(false)
  const [acceptsTerms, setAcceptsTerms] = useState(false)
  // The provider a session was last asked for, so a failure is not retried
  // in a loop.
  const requested = useRef<string | null>(null)

  const sessionReady = !!selected && activeSession?.provider_id === selected

  // The payment form needs a payment session for the chosen method: start it
  // as soon as the step is open and a method is chosen.
  useEffect(() => {
    if (
      !isOpen ||
      !selected ||
      sessionReady ||
      requested.current === selected
    ) {
      return
    }
    requested.current = selected
    setError(null)
    initiatePaymentSession(cart, { provider_id: selected }).catch(
      (err: Error) => setError(err.message)
    )
  }, [isOpen, selected, sessionReady, cart])

  const ready = !!cart.shipping_methods?.length
  const paymentFilled = isStripeLike(selected) ? cardComplete : sessionReady

  return (
    <CheckoutStep
      step="payment"
      number={3}
      title="Paiement"
      state={isOpen && ready ? "open" : "todo"}
    >
      {availablePaymentMethods.length > 1 && (
        <fieldset className="mb-6">
          <legend className="sr-only">Moyen de paiement</legend>
          <div className="flex flex-col gap-3">
            {availablePaymentMethods.map((method) => (
              <label
                key={method.id}
                className={
                  "flex cursor-pointer items-center gap-4 border px-5 py-4 font-text text-[16px] font-semibold text-encre transition-colors " +
                  (selected === method.id
                    ? "border-encre bg-calcaire/60"
                    : "border-pierre hover:border-encre/50")
                }
                data-testid="payment-method-radio"
              >
                <input
                  type="radio"
                  name="payment_method"
                  value={method.id}
                  checked={selected === method.id}
                  onChange={() => {
                    setCardComplete(false)
                    setSelected(method.id)
                  }}
                  className="size-4 accent-encre"
                />
                {getPaymentInfo(method.id)?.title ?? method.id}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {isStripeLike(selected) &&
        (stripeReady && sessionReady ? (
          <div className="border border-pierre bg-white px-5 py-5">
            <PaymentElement
              options={{ layout: "tabs" }}
              onChange={(event) => {
                setError(null)
                setCardComplete(event.complete)
              }}
              onLoadError={(event) => {
                setCardComplete(false)
                setError(
                  getPaymentErrorMessage(event.error) ??
                    "Le formulaire de paiement n’a pas pu se charger."
                )
              }}
            />
          </div>
        ) : (
          <p className="font-text text-[14px] text-encre-2">
            Préparation du paiement sécurisé…
          </p>
        ))}

      {isManual(selected) && (
        <p
          className="border border-dashed border-pierre px-5 py-4 font-text text-[14px] leading-relaxed text-encre-2"
          data-testid="manual-payment-note"
        >
          Paiement test : la commande est enregistrée sans débit. Ce moyen de
          paiement sert au développement et ne doit pas rester actif en ligne.
        </p>
      )}

      <div className="mt-8 flex flex-col gap-4 font-text text-[15px] leading-snug text-encre">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={isAdult}
            onChange={() => setIsAdult(!isAdult)}
            className="mt-0.5 size-5 shrink-0 accent-encre"
            data-testid="age-confirmation-checkbox"
          />
          <span>
            Je certifie avoir 18 ans ou plus.{" "}
            <span className="text-encre-2">
              La vente d’alcool est interdite aux mineurs.
            </span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={acceptsTerms}
            onChange={() => setAcceptsTerms(!acceptsTerms)}
            className="mt-0.5 size-5 shrink-0 accent-encre"
            data-testid="terms-checkbox"
          />
          <span>
            J’ai lu et j’accepte les{" "}
            <LocalizedClientLink
              href="/cgv"
              target="_blank"
              className="underline underline-offset-4 hover:text-brique"
            >
              conditions générales de vente
            </LocalizedClientLink>
            , dont le{" "}
            <LocalizedClientLink
              href="/cgv#retractation"
              target="_blank"
              className="underline underline-offset-4 hover:text-brique"
            >
              droit de rétractation
            </LocalizedClientLink>
            .
          </span>
        </label>
      </div>

      <div className="mt-8">
        <PaymentButton
          cart={cart}
          disabled={!isAdult || !acceptsTerms || !paymentFilled}
          data-testid="submit-order-button"
        />
        <ErrorMessage
          error={error}
          data-testid="payment-method-error-message"
        />
        {isStripeLike(selected) && (
          <p className="mt-4 font-text text-[12px] leading-relaxed text-encre-2">
            Paiement sécurisé par Stripe : le domaine ne voit jamais votre
            numéro de carte.
          </p>
        )}
      </div>
    </CheckoutStep>
  )
}

export default Payment
