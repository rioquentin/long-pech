import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { markOrderPickedUpWorkflow } from "../../../../../workflows/preparation/preparation"
import type { AdminPreparationActionResponse } from "../../types"

/** Pickup: the customer came and took the order. */
export const POST = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<AdminPreparationActionResponse>,
) => {
  await markOrderPickedUpWorkflow(req.scope).run({
    input: { order_id: req.params.id },
  })
  res.json({ order_id: req.params.id })
}
