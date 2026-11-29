import { MedusaService } from "@medusajs/framework/utils"

import VisitRequest from "./models/visit-request"

/** CRUD for visit requests. */
class VisitModuleService extends MedusaService({ VisitRequest }) {}

export default VisitModuleService
