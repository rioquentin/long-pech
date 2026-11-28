import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import type { AdminProductWineResponse } from "../../../../../../modules/wine/types/http"
import { createProductVintageWorkflow } from "../../../../../../workflows/wine/vintages"
import { getProductWine } from "../get-product-wine"
import type { AdminCreateVintageType } from "../validators"

/** Adds a vintage to the product's cuvée. */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminCreateVintageType>,
  res: MedusaResponse<AdminProductWineResponse>
) => {
  await createProductVintageWorkflow(req.scope).run({
    input: { product_id: req.params.id, vintage: req.validatedBody },
  })
  res.json(await getProductWine(req.scope, req.params.id))
}
