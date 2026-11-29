import { model } from "@medusajs/framework/utils"

import { VISIT_FORMULAS, VISIT_REQUEST_STATUSES } from "../constants"

/**
 * A visitor's request for a visit or a tasting at the domain. The domain
 * confirms the date by phone or e-mail, then marks the request in the admin.
 */
const VisitRequest = model
  .define("visit_request", {
    id: model.id({ prefix: "visreq" }).primaryKey(),
    formula: model.enum([...VISIT_FORMULAS]),
    name: model.text(),
    email: model.text(),
    phone: model.text().nullable(),
    /** Preferred day, as asked by the visitor (YYYY-MM-DD). */
    preferred_date: model.text().nullable(),
    party_size: model.number(),
    message: model.text().nullable(),
    status: model.enum([...VISIT_REQUEST_STATUSES]).default("new"),
  })
  .indexes([{ on: ["status"] }])

export default VisitRequest
