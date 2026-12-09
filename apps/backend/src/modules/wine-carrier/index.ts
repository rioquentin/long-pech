import { ModuleProvider, Modules } from "@medusajs/framework/utils"

import WineCarrierService from "./service"

/** Fulfillment provider for home delivery by a wine carrier. */
export default ModuleProvider(Modules.FULFILLMENT, {
  services: [WineCarrierService],
})
