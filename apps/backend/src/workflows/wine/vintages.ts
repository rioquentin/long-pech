import type { DeleteEntityInput } from "@medusajs/framework/modules-sdk"
import { removeRemoteLinkStep } from "@medusajs/medusa/core-flows"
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
import {
  createVintageStep,
  softDeleteVintageStep,
  updateVintageStep,
} from "./steps/vintage-steps"
import type { VintageFieldsInput } from "./types"

export const createProductVintageWorkflowId = "create-product-vintage"

/** Adds a vintage to the product's cuvée. */
export const createProductVintageWorkflow = createWorkflow(
  createProductVintageWorkflowId,
  (input: { product_id: string; vintage: VintageFieldsInput }) => {
    const state = resolveProductWineStep({ product_id: input.product_id })
    validateProductWineStep({ state, require_cuvee: true })
    const data = transform({ state, input }, ({ state, input }) => ({
      cuvee_id: state.cuvee_id ?? "",
      fields: input.vintage,
    }))
    const vintage = createVintageStep(data)
    return new WorkflowResponse(vintage)
  }
)

export const updateProductVintageWorkflowId = "update-product-vintage"

/** Updates one of the product's vintages. */
export const updateProductVintageWorkflow = createWorkflow(
  updateProductVintageWorkflowId,
  (input: {
    product_id: string
    vintage_id: string
    vintage: Partial<VintageFieldsInput>
  }) => {
    const state = resolveProductWineStep({ product_id: input.product_id })
    validateProductWineStep({ state, vintage_id: input.vintage_id })
    const data = transform({ input }, ({ input }) => ({
      id: input.vintage_id,
      fields: input.vintage,
    }))
    const vintage = updateVintageStep(data)
    return new WorkflowResponse(vintage)
  }
)

export const deleteProductVintageWorkflowId = "delete-product-vintage"

/** Deletes one of the product's vintages and unlinks its variants. */
export const deleteProductVintageWorkflow = createWorkflow(
  deleteProductVintageWorkflowId,
  (input: { product_id: string; vintage_id: string }) => {
    const state = resolveProductWineStep({ product_id: input.product_id })
    validateProductWineStep({ state, vintage_id: input.vintage_id })
    const target = transform({ input }, ({ input }) => ({
      id: input.vintage_id,
    }))
    softDeleteVintageStep(target)
    const links = transform(
      { target },
      ({ target }): DeleteEntityInput => ({
        [WINE_MODULE]: { vintage_id: [target.id] },
      })
    )
    removeRemoteLinkStep(links)
    return new WorkflowResponse(target)
  }
)
