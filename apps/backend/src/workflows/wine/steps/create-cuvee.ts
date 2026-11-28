import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { WINE_MODULE } from "../../../modules/wine"
import type WineModuleService from "../../../modules/wine/service"
import type { CuveeFieldsInput, GrapeInput } from "../types"

export type CreateCuveeStepInput = {
  fields: CuveeFieldsInput
  grapes: GrapeInput[]
}

/** Creates a cuvée with its grape blend. Compensation deletes it. */
export const createCuveeStep = createStep(
  "create-cuvee",
  async ({ fields, grapes }: CreateCuveeStepInput, { container }) => {
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    const cuvee = await wine.createCuvees(fields)
    if (grapes.length) {
      await wine.createCuveeGrapes(
        grapes.map((grape, rank) => ({ ...grape, rank, cuvee_id: cuvee.id }))
      )
    }
    return new StepResponse({ id: cuvee.id }, cuvee.id)
  },
  async (cuveeId, { container }) => {
    if (!cuveeId) {
      return
    }
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    await wine.deleteCuvees(cuveeId)
  }
)
