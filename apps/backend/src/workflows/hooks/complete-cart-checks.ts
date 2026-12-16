import { completeCartWorkflow } from "@medusajs/medusa/core-flows"
import { MedusaError } from "@medusajs/framework/utils"

/** Medusa's built-in provider: accepts any order without taking money. */
const TEST_PAYMENT_PROVIDER = "pp_system_default"

/**
 * Selling wine in France: no order without the buyer certifying they are 18 or
 * over and accepting the terms of sale. The checkout records both, with their
 * time, in the cart's metadata; this refuses any cart completed without them,
 * including straight through the Store API.
 *
 * In production, it also refuses the test payment, in case it was left
 * enabled on the region (ALLOW_TEST_PAYMENT=true lifts this, for a rehearsal).
 */
completeCartWorkflow.hooks.validate(({ cart }) => {
  const metadata = (cart.metadata ?? {}) as Record<string, unknown>
  const recorded = (key: string) =>
    typeof metadata[key] === "string" && metadata[key] !== ""

  if (!recorded("age_confirmed_at") || !recorded("terms_accepted_at")) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Confirmez avoir 18 ans ou plus et accepter les conditions générales de vente.",
    )
  }

  const testPaymentAllowed =
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_TEST_PAYMENT === "true"
  const sessions: { provider_id?: string | null }[] =
    cart.payment_collection?.payment_sessions ?? []
  if (
    !testPaymentAllowed &&
    sessions.some((session) => session?.provider_id === TEST_PAYMENT_PROVIDER)
  ) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Ce moyen de paiement n'est pas disponible. Choisissez le paiement par carte.",
    )
  }
})
