import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { setCuveeOnSaleWorkflow } from "../../../../../../workflows/cave/cave"
import type { AdminSetCuveeOnSaleType } from "../../../validators"

/** Puts a cuvée on sale on the shop, or takes it off. */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminSetCuveeOnSaleType>,
  res: MedusaResponse<{ product_id: string; on_sale: boolean }>,
) => {
  const { result } = await setCuveeOnSaleWorkflow(req.scope).run({
    input: { product_id: req.params.id, on_sale: req.validatedBody.on_sale },
  })
  res.json(result)
}
