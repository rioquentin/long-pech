import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import type {
  AdminVisitRequest,
  AdminVisitRequestResponse,
} from "../../../../modules/visit/types/http"
import { updateVisitRequestStatusWorkflow } from "../../../../workflows/visit/visit-requests"
import { VISIT_REQUEST_FIELDS } from "../route"
import type { AdminUpdateVisitRequestType } from "../validators"

/** Marks a visit request as confirmed, declined or new. */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminUpdateVisitRequestType>,
  res: MedusaResponse<AdminVisitRequestResponse>,
) => {
  await updateVisitRequestStatusWorkflow(req.scope).run({
    input: { id: req.params.id, status: req.validatedBody.status },
  })
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [visitRequest],
  } = await query.graph(
    {
      entity: "visit_request",
      fields: VISIT_REQUEST_FIELDS,
      filters: { id: req.params.id },
    },
    { throwIfKeyNotFound: true },
  )
  res.json({ visit_request: visitRequest as unknown as AdminVisitRequest })
}
