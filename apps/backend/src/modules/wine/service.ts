import { MedusaService } from "@medusajs/framework/utils"

import Cuvee from "./models/cuvee"
import CuveeGrape from "./models/cuvee-grape"
import Vintage from "./models/vintage"

/** CRUD for cuvées, their grape blend and their vintages. */
class WineModuleService extends MedusaService({
  Cuvee,
  CuveeGrape,
  Vintage,
}) {}

export default WineModuleService
