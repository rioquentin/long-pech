import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { markOrderReadyForPickupWorkflow } from "../../../../../workflows/preparation/preparation"
import type { AdminPreparationActionResponse } from "../../types"

/** Pickup: the order is packed and waits at the domain. */
export const POST = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<AdminPreparationActionResponse>,
) => {
  await markOrderReadyForPickupWorkflow(req.scope).run({
    input: { order_id: req.params.id },
  })
  res.json({ order_id: req.params.id })
}
