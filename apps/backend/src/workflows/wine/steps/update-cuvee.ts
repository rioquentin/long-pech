import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { WINE_MODULE } from "../../../modules/wine"
import type WineModuleService from "../../../modules/wine/service"
import type { CuveeFieldsInput, GrapeInput } from "../types"

export type UpdateCuveeStepInput = {
  id: string
  fields: CuveeFieldsInput
  /** The whole blend: it replaces the previous one. */
  grapes: GrapeInput[]
}

type Snapshot = {
  id: string
  fields: CuveeFieldsInput
  grapes: GrapeInput[]
}

/**
 * Updates a cuvée and replaces its grape blend. Compensation restores the
 * previous fields and blend.
 */
export const updateCuveeStep = createStep(
  "update-cuvee",
  async ({ id, fields, grapes }: UpdateCuveeStepInput, { container }) => {
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    const previous = await wine.retrieveCuvee(id, { relations: ["grapes"] })
    const snapshot: Snapshot = {
      id,
      fields: {
        color: previous.color,
        appellation: previous.appellation,
        mention: previous.mention,
        serving_temperature_min: previous.serving_temperature_min,
        serving_temperature_max: previous.serving_temperature_max,
        food_pairings: previous.food_pairings,
      },
      grapes: [...previous.grapes]
        .sort((a, b) => a.rank - b.rank)
        .map(({ variety, percentage }) => ({ variety, percentage })),
    }

    await wine.updateCuvees({ id, ...fields })
    await replaceGrapes(wine, id, grapes)

    return new StepResponse({ id }, snapshot)
  },
  async (snapshot, { container }) => {
    if (!snapshot) {
      return
    }
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    await wine.updateCuvees({ id: snapshot.id, ...snapshot.fields })
    await replaceGrapes(wine, snapshot.id, snapshot.grapes)
  }
)

async function replaceGrapes(
  wine: WineModuleService,
  cuveeId: string,
  grapes: GrapeInput[]
): Promise<void> {
  const existing = await wine.listCuveeGrapes({ cuvee_id: cuveeId })
  if (existing.length) {
    await wine.deleteCuveeGrapes(existing.map((grape) => grape.id))
  }
  if (grapes.length) {
    await wine.createCuveeGrapes(
      grapes.map((grape, rank) => ({ ...grape, rank, cuvee_id: cuveeId }))
    )
  }
}
