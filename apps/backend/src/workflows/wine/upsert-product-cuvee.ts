import { createRemoteLinkStep } from "@medusajs/medusa/core-flows"
import { Modules } from "@medusajs/framework/utils"
import {
  createWorkflow,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { WINE_MODULE } from "../../modules/wine"
import { createCuveeStep } from "./steps/create-cuvee"
import { resolveProductWineStep } from "./steps/resolve-product-wine"
import { updateCuveeStep } from "./steps/update-cuvee"
import type { CuveeFieldsInput, GrapeInput } from "./types"

export type UpsertProductCuveeInput = CuveeFieldsInput & {
  product_id: string
  /** The whole grape blend; it replaces the previous one. */
  grapes: GrapeInput[]
}

export const upsertProductCuveeWorkflowId = "upsert-product-cuvee"

/**
 * Creates the product's cuvée (and links it to the product) or updates it.
 */
export const upsertProductCuveeWorkflow = createWorkflow(
  upsertProductCuveeWorkflowId,
  (input: UpsertProductCuveeInput) => {
    const state = resolveProductWineStep({ product_id: input.product_id })

    const fields = transform({ input }, ({ input }): CuveeFieldsInput => ({
      color: input.color,
      appellation: input.appellation ?? null,
      mention: input.mention ?? null,
      serving_temperature_min: input.serving_temperature_min ?? null,
      serving_temperature_max: input.serving_temperature_max ?? null,
      food_pairings: input.food_pairings ?? [],
    }))

    const created = when(
      "create-cuvee-if-missing",
      { state },
      ({ state }) => !state.cuvee_id
    ).then(() => {
      const cuvee = createCuveeStep({ fields, grapes: input.grapes })
      const link = transform({ input, cuvee }, ({ input, cuvee }) => [
        {
          [Modules.PRODUCT]: { product_id: input.product_id },
          [WINE_MODULE]: { cuvee_id: cuvee.id },
        },
      ])
      createRemoteLinkStep(link)
      return cuvee
    })

    const updated = when(
      "update-cuvee-if-present",
      { state },
      ({ state }) => !!state.cuvee_id
    ).then(
      () => {
        const id = transform({ state }, ({ state }) => state.cuvee_id ?? "")
        return updateCuveeStep({ id, fields, grapes: input.grapes })
      }
    )

    const cuvee = transform({ created, updated }, ({ created, updated }) => ({
      id: created?.id ?? updated?.id ?? "",
    }))
    return new WorkflowResponse(cuvee)
  }
)
