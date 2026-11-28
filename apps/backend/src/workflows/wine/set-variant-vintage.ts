import {
  createRemoteLinkStep,
  dismissRemoteLinkStep,
} from "@medusajs/medusa/core-flows"
import { Modules } from "@medusajs/framework/utils"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { WINE_MODULE } from "../../modules/wine"
import {
  resolveProductWineStep,
  validateProductWineStep,
} from "./steps/resolve-product-wine"

export type SetVariantVintageInput = {
  product_id: string
  variant_id: string
  /** `null` unlinks the variant from any vintage. */
  vintage_id: string | null
}

export const setVariantVintageWorkflowId = "set-variant-vintage"

/** Links a product variant to one of the product's vintages (or unlinks it). */
export const setVariantVintageWorkflow = createWorkflow(
  setVariantVintageWorkflowId,
  (input: SetVariantVintageInput) => {
    const state = resolveProductWineStep({ product_id: input.product_id })

    validateProductWineStep({
      state,
      variant_id: input.variant_id,
      vintage_id: input.vintage_id,
    })

    const plan = transform({ state, input }, ({ state, input }) => {
      const current =
        state.variants.find((variant) => variant.id === input.variant_id)
          ?.vintage_id ?? null
      const link = (vintageId: string) => ({
        [Modules.PRODUCT]: { product_variant_id: input.variant_id },
        [WINE_MODULE]: { vintage_id: vintageId },
      })
      return {
        dismiss: current ? [link(current)] : [],
        create: input.vintage_id ? [link(input.vintage_id)] : [],
      }
    })

    const toDismiss = transform({ plan }, ({ plan }) => plan.dismiss)
    const toCreate = transform({ plan }, ({ plan }) => plan.create)
    dismissRemoteLinkStep(toDismiss).config({ name: "dismiss-variant-vintage" })
    createRemoteLinkStep(toCreate).config({ name: "create-variant-vintage" })

    return new WorkflowResponse({ variant_id: input.variant_id })
  }
)
