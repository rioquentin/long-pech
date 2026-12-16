import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows"
import { hasFlag } from "./args"

const STRIPE_PROVIDER = "pp_stripe_stripe"
const TEST_PROVIDER = "pp_system_default"

/**
 * Turns card payment by Stripe on for the France region (idempotent).
 * Needs STRIPE_API_KEY in .env, so that the Stripe provider is loaded.
 *
 * The test payment (no card, no charge) stays available for development;
 * pass `without-test-payment` to remove it, as must be done before launch:
 *   pnpm exec medusa exec ./src/scripts/enable-stripe.ts without-test-payment
 */
export default async function enableStripe({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  if (!process.env.STRIPE_API_KEY) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "STRIPE_API_KEY is empty: add the Stripe secret key to .env first",
    )
  }

  const { data: providers } = await query.graph({
    entity: "payment_provider",
    fields: ["id"],
    filters: { id: STRIPE_PROVIDER },
  })
  if (!providers.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `${STRIPE_PROVIDER} is not registered: restart the backend after setting STRIPE_API_KEY`,
    )
  }

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name"],
    filters: { name: "France" },
  })
  const region = regions[0]
  if (!region) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No France region: run setup-france-region.ts first",
    )
  }

  const keepTestPayment = !hasFlag(args, "without-test-payment")
  const paymentProviders = keepTestPayment
    ? [STRIPE_PROVIDER, TEST_PROVIDER]
    : [STRIPE_PROVIDER]

  await updateRegionsWorkflow(container).run({
    input: {
      selector: { id: region.id },
      update: { payment_providers: paymentProviders },
    },
  })

  logger.info(
    `Region ${region.name}: payment providers set to ${paymentProviders.join(", ")}`,
  )
}
