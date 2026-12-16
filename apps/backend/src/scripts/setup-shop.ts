import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { hasFlag } from "./args"
import enableStripe from "./enable-stripe"
import importArchiveCuvees from "./import-archive-cuvees"
import removeDemoCatalog from "./remove-demo-catalog"
import setProvisionalPrices from "./set-provisional-prices"
import setupFranceRegion from "./setup-france-region"
import setupInventory from "./setup-inventory"
import setupShipping from "./setup-shipping"

/**
 * Turns a fresh database (after `medusa db:migrate`, which seeds the starter's
 * demo shop) into the domain's shop, in the right order. Every step is
 * idempotent: running it again changes nothing.
 *
 *   pnpm setup:shop                        # local, test payment kept
 *   pnpm setup:shop without-test-payment   # production
 *
 * Stripe is switched on for France only when STRIPE_API_KEY is set.
 */
export default async function setupShop({ container, args }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const steps: [string, (input: ExecArgs) => Promise<void>][] = [
    ["Remove the starter's demo catalog", removeDemoCatalog],
    ["Import the domain's cuvées", importArchiveCuvees],
    ["Set the provisional prices", setProvisionalPrices],
    ["Make France the only market", setupFranceRegion],
    ["Set up delivery and pickup", setupShipping],
    ["Track the stock of each wine", setupInventory],
  ]
  if (hasFlag(args, "without-test-payment") && !process.env.STRIPE_API_KEY) {
    throw new Error(
      "without-test-payment needs STRIPE_API_KEY: the shop would have no way to pay.",
    )
  }
  if (process.env.STRIPE_API_KEY) {
    steps.push(["Enable card payment (Stripe)", enableStripe])
  } else {
    logger.warn("STRIPE_API_KEY is not set: card payment is not enabled.")
  }

  for (const [label, step] of steps) {
    logger.info(`Setup: ${label}…`)
    await step({ container, args })
  }
  // The storefront needs this public key (NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY).
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: keys } = await query.graph({
    entity: "api_key",
    fields: ["token"],
    filters: { type: "publishable", revoked_at: null },
  })
  logger.info(
    `Setup: done. Publishable key for the storefront: ${keys[0]?.token ?? "none"}`,
  )
}
