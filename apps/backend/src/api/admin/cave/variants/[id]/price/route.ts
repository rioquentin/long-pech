import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { setWinePriceWorkflow } from "../../../../../../workflows/cave/cave"
import type { AdminSetWinePriceType } from "../../../validators"

/** New bottle price; the carton prices follow. */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminSetWinePriceType>,
  res: MedusaResponse<{ variant_id: string; price: number }>,
) => {
  const { result } = await setWinePriceWorkflow(req.scope).run({
    input: { variant_id: req.params.id, price: req.validatedBody.price },
  })
  res.json(result)
}
