import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { shipOrderWorkflow } from "../../../../../workflows/preparation/preparation"
import type { AdminPreparationActionResponse } from "../../types"
import type { AdminShipOrderType } from "../../validators"

/** Home delivery: the order is packed and handed to the carrier. */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminShipOrderType>,
  res: MedusaResponse<AdminPreparationActionResponse>,
) => {
  await shipOrderWorkflow(req.scope).run({
    input: {
      order_id: req.params.id,
      tracking_number: req.validatedBody.tracking_number || undefined,
    },
  })
  res.json({ order_id: req.params.id })
}
