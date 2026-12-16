import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import {
  createTaxRatesWorkflow,
  createTaxRegionsWorkflow,
  updateRegionsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"

import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies"

/**
 * Turns the starter's "Europe" region into the shop's only market: France,
 * in euros only, with prices entered and shown VAT included (on the euro and
 * on the region), and French VAT at 20 % (the rate for wine).
 *
 * Idempotent: running it again changes nothing.
 *
 * Run: pnpm exec medusa exec ./src/scripts/setup-france-region.ts (from apps/backend)
 */

const VAT_RATE = 20

export default async function setupFranceRegion({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  // The euro region (the starter's "Europe", or "France" once renamed).
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "metadata", "countries.iso_2"],
    filters: { currency_code: "eur" },
  })
  const region = regions[0]
  if (!region) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No euro region to turn into France",
    )
  }

  await updateRegionsWorkflow(container).run({
    input: {
      selector: { id: region.id },
      update: {
        name: "France",
        countries: ["fr"],
        is_tax_inclusive: true,
        // Returns, shipping and delays given to search engines (structured
        // data): the domain's, not the starter's.
        metadata: { ...region.metadata, ...DEFAULT_REGION_STORE_POLICIES },
      },
    },
  })
  logger.info(`Region ${region.id}: France only, prices VAT included.`)

  // Euros only, VAT included. The currency's price preference applies even
  // where the region's is not looked up.
  const [store] = await container.resolve(Modules.STORE).listStores()
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        // Shown at the top of the admin.
        name: "Domaine de Long-Pech",
        supported_currencies: [
          { currency_code: "eur", is_default: true, is_tax_inclusive: true },
        ],
      },
    },
  })
  logger.info("Store: Domaine de Long-Pech, euros only, prices VAT included.")

  // French VAT.
  const tax = container.resolve(Modules.TAX)
  // The country-level tax region (not a province).
  let [taxRegion] = (await tax.listTaxRegions({ country_code: "fr" })).filter(
    (candidate) => !candidate.parent_id,
  )
  if (!taxRegion) {
    const { result } = await createTaxRegionsWorkflow(container).run({
      input: [{ country_code: "fr", provider_id: "tp_system" }],
    })
    taxRegion = result[0]
  }
  const rates = (
    await tax.listTaxRates({ tax_region_id: taxRegion.id })
  ).filter((rate) => rate.is_default)
  if (rates.length) {
    logger.info(`French VAT already set: ${rates[0].rate} %.`)
    return
  }
  await createTaxRatesWorkflow(container).run({
    input: [
      {
        tax_region_id: taxRegion.id,
        name: `TVA ${VAT_RATE} %`,
        code: "TVA",
        rate: VAT_RATE,
        is_default: true,
      },
    ],
  })
  logger.info(`French VAT set: ${VAT_RATE} %.`)
}
