import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import type { AdminProductWineResponse } from "../../../../../../../modules/wine/types/http"
import {
  deleteProductVintageWorkflow,
  updateProductVintageWorkflow,
} from "../../../../../../../workflows/wine/vintages"
import { getProductWine } from "../../get-product-wine"
import type { AdminUpdateVintageType } from "../../validators"

/** Updates one of the product's vintages. */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminUpdateVintageType>,
  res: MedusaResponse<AdminProductWineResponse>
) => {
  await updateProductVintageWorkflow(req.scope).run({
    input: {
      product_id: req.params.id,
      vintage_id: req.params.vintage_id,
      vintage: req.validatedBody,
    },
  })
  res.json(await getProductWine(req.scope, req.params.id))
}

/** Deletes one of the product's vintages (its variants are unlinked). */
export const DELETE = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<AdminProductWineResponse>
) => {
  await deleteProductVintageWorkflow(req.scope).run({
    input: { product_id: req.params.id, vintage_id: req.params.vintage_id },
  })
  res.json(await getProductWine(req.scope, req.params.id))
}
