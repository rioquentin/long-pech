"use client"

import { isManual, isStripeLike } from "@lib/constants"
import { placeOrder, recordCheckoutConsents } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import { HttpTypes } from "@medusajs/types"
import SiteButton from "@modules/common/components/site-button"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import { useParams } from "next/navigation"
import { useState } from "react"

import ErrorMessage from "../error-message"

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart
  /** True until the confirmations are ticked and the payment form filled. */
  disabled: boolean
  "data-testid": string
}

const ORDER_FAILED = "La commande n’a pas pu être enregistrée"

/**
 * "Commander et payer": records the buyer's confirmations on the cart, takes
 * the payment, then turns the cart into an order (which redirects to the
 * confirmation page).
 */
const PaymentButton = ({
  cart,
  disabled,
  "data-testid": dataTestId,
}: PaymentButtonProps) => {
  const notReady =
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    (cart.shipping_methods?.length ?? 0) < 1
  const session = cart.payment_collection?.payment_sessions?.find(
    (s) => s.status === "pending"
  )
  const label = `Commander et payer ${convertToLocale({
    amount: cart.total ?? 0,
    currency_code: cart.currency_code,
    locale: "fr-FR",
  })}`

  if (isStripeLike(session?.provider_id)) {
    return (
      <StripePaymentButton
        cart={cart}
        disabled={disabled || notReady}
        label={label}
        data-testid={dataTestId}
      />
    )
  }
  if (isManual(session?.provider_id)) {
    return (
      <ManualPaymentButton
        disabled={disabled || notReady}
        label={label}
        data-testid={dataTestId}
      />
    )
  }
  return (
    <SiteButton disabled className="w-full sm:w-auto">
      {label}
    </SiteButton>
  )
}

const completeOrder = async (setError: (message: string) => void) => {
  await placeOrder().catch((err: Error) =>
    setError(`${ORDER_FAILED} : ${err.message}`)
  )
}

const StripePaymentButton = ({
  cart,
  disabled,
  label,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  disabled: boolean
  label: string
  "data-testid": string
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const stripe = useStripe()
  const elements = useElements()
  const { countryCode } = useParams()

  const handlePayment = async () => {
    if (!stripe || !elements) {
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await recordCheckoutConsents()
      const billing = cart.billing_address
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment(
        {
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/api/payment-return?cart_id=${cart.id}&country_code=${countryCode}`,
            payment_method_data: {
              billing_details: {
                name: `${billing?.first_name ?? ""} ${
                  billing?.last_name ?? ""
                }`.trim(),
                address: {
                  city: billing?.city ?? undefined,
                  country: billing?.country_code ?? undefined,
                  line1: billing?.address_1 ?? undefined,
                  line2: billing?.address_2 ?? undefined,
                  postal_code: billing?.postal_code ?? undefined,
                  state: billing?.province ?? undefined,
                },
                email: cart.email,
                phone: billing?.phone ?? undefined,
              },
            },
          },
          // Card payments complete here; only methods that need it leave the site.
          redirect: "if_required",
        }
      )
      const status =
        stripeError?.payment_intent?.status ?? paymentIntent?.status
      if (status === "requires_capture" || status === "succeeded") {
        await completeOrder(setError)
      } else if (stripeError) {
        setError(getPaymentErrorMessage(stripeError))
      }
    } catch (err) {
      setError(
        getPaymentErrorMessage(
          err as Parameters<typeof getPaymentErrorMessage>[0]
        )
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SiteButton
        onClick={handlePayment}
        disabled={disabled || !stripe || !elements}
        isLoading={submitting}
        className="w-full sm:w-auto"
        data-testid={dataTestId}
      >
        {label}
      </SiteButton>
      <ErrorMessage error={error} data-testid="stripe-payment-error-message" />
    </>
  )
}

const ManualPaymentButton = ({
  disabled,
  label,
  "data-testid": dataTestId,
}: {
  disabled: boolean
  label: string
  "data-testid": string
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePayment = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await recordCheckoutConsents()
      await completeOrder(setError)
    } catch (err) {
      setError(`${ORDER_FAILED} : ${(err as Error).message}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SiteButton
        onClick={handlePayment}
        disabled={disabled}
        isLoading={submitting}
        className="w-full sm:w-auto"
        data-testid={dataTestId}
      >
        {label}
      </SiteButton>
      <ErrorMessage error={error} data-testid="manual-payment-error-message" />
    </>
  )
}

export default PaymentButton
