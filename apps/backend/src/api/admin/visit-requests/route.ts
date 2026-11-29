import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import type {
  AdminVisitRequest,
  AdminVisitRequestListResponse,
} from "../../../modules/visit/types/http"

export const VISIT_REQUEST_FIELDS = [
  "id",
  "formula",
  "name",
  "email",
  "phone",
  "preferred_date",
  "party_size",
  "message",
  "status",
  "created_at",
]

/** All visit requests, newest first. */
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<AdminVisitRequestListResponse>,
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "visit_request",
    fields: VISIT_REQUEST_FIELDS,
    pagination: { order: { created_at: "DESC" }, take: 500 },
  })
  res.json({ visit_requests: data as unknown as AdminVisitRequest[] })
}
