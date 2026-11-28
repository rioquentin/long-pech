import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import type { AdminProductWineResponse } from "../../../../../modules/wine/types/http"
import { upsertProductCuveeWorkflow } from "../../../../../workflows/wine/upsert-product-cuvee"
import { getProductWine } from "./get-product-wine"
import type { AdminUpsertCuveeType } from "./validators"

/** The product's wine data: cuvée, grape blend, vintages, variant links. */
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<AdminProductWineResponse>
) => {
  res.json(await getProductWine(req.scope, req.params.id))
}

/** Creates or updates the product's cuvée (the grape blend is replaced). */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminUpsertCuveeType>,
  res: MedusaResponse<AdminProductWineResponse>
) => {
  await upsertProductCuveeWorkflow(req.scope).run({
    input: { ...req.validatedBody, product_id: req.params.id },
  })
  res.json(await getProductWine(req.scope, req.params.id))
}
