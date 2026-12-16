import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { changeWineStockWorkflow } from "../../../../../../workflows/cave/cave"
import type { AdminCaveStockResponse } from "../../../types"
import type { AdminChangeWineStockType } from "../../../validators"

/** Bottles out of the cellar, in, or the right count. */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminChangeWineStockType>,
  res: MedusaResponse<AdminCaveStockResponse>,
) => {
  const { result } = await changeWineStockWorkflow(req.scope).run({
    input: { variant_id: req.params.id, change: req.validatedBody },
  })
  res.json(result)
}
