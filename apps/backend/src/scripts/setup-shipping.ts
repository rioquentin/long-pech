import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import {
  createLocationFulfillmentSetWorkflow,
  createServiceZonesWorkflow,
  createShippingOptionsWorkflow,
  deleteShippingOptionsWorkflow,
  updateServiceZonesWorkflow,
  updateStockLocationsWorkflow,
} from "@medusajs/medusa/core-flows"

/**
 * Delivery set-up of the shop, from the starter's European warehouse:
 * - the stock location becomes the domain, at its address;
 * - home delivery in mainland France by the wine carrier (price by number of
 *   bottles, computed by the `wine-carrier` provider), replacing the starter's
 *   "Europe" zone and its flat-rate options;
 * - free pickup at the domain (a "pickup" fulfillment set).
 *
 * Idempotent: running it again changes nothing.
 *
 * Run: pnpm exec medusa exec ./src/scripts/setup-shipping.ts (from apps/backend)
 */

const WINE_CARRIER_PROVIDER = "wine-carrier_wine-carrier"
const MANUAL_PROVIDER = "manual_manual"

const HOME_DELIVERY = "Livraison à domicile"
const PICKUP = "Retrait au domaine"

const DOMAIN_ADDRESS = {
  address_1: "582 route de Lapeyrière",
  postal_code: "81310",
  city: "Lisle-sur-Tarn",
  country_code: "FR",
}

/** Options shown to shoppers, never used for returns. */
const STORE_RULES = [
  { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
  { attribute: "is_return", value: "false", operator: "eq" as const },
]

const FRANCE = [{ type: "country" as const, country_code: "fr" }]

export default async function setupShipping({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const fulfillment = container.resolve(Modules.FULFILLMENT)

  const loadLocation = async () => {
    const { data } = await query.graph({
      entity: "stock_location",
      fields: [
        "id",
        "fulfillment_providers.id",
        "fulfillment_sets.id",
        "fulfillment_sets.type",
        "fulfillment_sets.service_zones.id",
        "fulfillment_sets.service_zones.shipping_options.id",
        "fulfillment_sets.service_zones.shipping_options.name",
      ],
    })
    if (!data[0]) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "No stock location")
    }
    return data[0]
  }

  let location = await loadLocation()

  // The domain ships its own wine.
  await updateStockLocationsWorkflow(container).run({
    input: {
      selector: { id: location.id },
      update: { name: "Domaine de Long-Pech", address: DOMAIN_ADDRESS },
    },
  })

  const providers = (location.fulfillment_providers ?? []).map((p) => p?.id)
  if (!providers.includes(WINE_CARRIER_PROVIDER)) {
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
      [Modules.FULFILLMENT]: { fulfillment_provider_id: WINE_CARRIER_PROVIDER },
    })
  }

  // Pickup at the domain: its own fulfillment set.
  if (!location.fulfillment_sets?.some((set) => set?.type === "pickup")) {
    await createLocationFulfillmentSetWorkflow(container).run({
      input: {
        location_id: location.id,
        fulfillment_set_data: { name: PICKUP, type: "pickup" },
      },
    })
  }
  location = await loadLocation()

  const shippingSet = location.fulfillment_sets?.find(
    (set) => set?.type === "shipping",
  )
  const pickupSet = location.fulfillment_sets?.find(
    (set) => set?.type === "pickup",
  )
  if (!shippingSet || !pickupSet) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "The domain needs a shipping and a pickup fulfillment set",
    )
  }
  await fulfillment.updateFulfillmentSets({
    id: shippingSet.id,
    name: "Livraison",
  })

  // Home delivery: mainland France only (Corsica is refused by the provider).
  const deliveryZone = shippingSet.service_zones?.[0]
  if (!deliveryZone) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "No delivery zone")
  }
  await updateServiceZonesWorkflow(container).run({
    input: {
      selector: { id: deliveryZone.id },
      update: { name: "France continentale", geo_zones: FRANCE },
    },
  })

  const [profile] = await fulfillment.listShippingProfiles({ type: "default" })
  if (!profile) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "No shipping profile")
  }

  const starterOptions = (deliveryZone.shipping_options ?? []).filter(
    (option) => option?.name !== HOME_DELIVERY,
  )
  if (starterOptions.length) {
    await deleteShippingOptionsWorkflow(container).run({
      input: { ids: starterOptions.map((option) => option!.id) },
    })
    logger.info(`Removed ${starterOptions.length} starter shipping options.`)
  }
  if (
    !deliveryZone.shipping_options?.some(
      (option) => option?.name === HOME_DELIVERY,
    )
  ) {
    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: HOME_DELIVERY,
          price_type: "calculated",
          provider_id: WINE_CARRIER_PROVIDER,
          service_zone_id: deliveryZone.id,
          shipping_profile_id: profile.id,
          type: {
            label: "Transporteur vin",
            description: "Livraison en cartons protégés, sous 3 à 6 jours ouvrés.",
            code: "home-delivery",
          },
          data: { id: "wine-carrier-home" },
          rules: STORE_RULES,
        },
      ],
    })
  }

  // Pickup: free, in France.
  const pickupZone = pickupSet.service_zones?.[0]
  let pickupZoneId = pickupZone?.id
  if (!pickupZoneId) {
    const { result } = await createServiceZonesWorkflow(container).run({
      input: {
        data: [
          {
            fulfillment_set_id: pickupSet.id,
            name: "Au domaine",
            geo_zones: FRANCE,
          },
        ],
      },
    })
    pickupZoneId = result[0].id
  }
  if (
    !pickupZone?.shipping_options?.some((option) => option?.name === PICKUP)
  ) {
    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: PICKUP,
          price_type: "flat",
          provider_id: MANUAL_PROVIDER,
          service_zone_id: pickupZoneId,
          shipping_profile_id: profile.id,
          type: {
            label: "Retrait",
            description: "Au domaine, à Lisle-sur-Tarn.",
            code: "pickup",
          },
          data: { id: "manual-fulfillment" },
          prices: [{ currency_code: "eur", amount: 0 }],
          rules: STORE_RULES,
        },
      ],
    })
  }

  logger.info(
    "Delivery set up: home delivery in mainland France, pickup at the domain.",
  )
}
