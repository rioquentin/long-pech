import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import type { AdminProductWineResponse } from "../../../../../../../modules/wine/types/http"
import { setVariantVintageWorkflow } from "../../../../../../../workflows/wine/set-variant-vintage"
import { getProductWine } from "../../../cuvee/get-product-wine"
import type { AdminSetVariantVintageType } from "../../../cuvee/validators"

/** Links the variant to one of the product's vintages, or unlinks it (null). */
export const POST = async (
  req: AuthenticatedMedusaRequest<AdminSetVariantVintageType>,
  res: MedusaResponse<AdminProductWineResponse>
) => {
  await setVariantVintageWorkflow(req.scope).run({
    input: {
      product_id: req.params.id,
      variant_id: req.params.variant_id,
      vintage_id: req.validatedBody.vintage_id,
    },
  })
  res.json(await getProductWine(req.scope, req.params.id))
}
