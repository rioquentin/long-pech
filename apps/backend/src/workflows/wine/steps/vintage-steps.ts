import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { WINE_MODULE } from "../../../modules/wine"
import type WineModuleService from "../../../modules/wine/service"
import type { VintageFieldsInput } from "../types"

async function assertYearFree(
  wine: WineModuleService,
  cuveeId: string,
  year: number,
  exceptId?: string
): Promise<void> {
  const sameYear = await wine.listVintages({ cuvee_id: cuveeId, year })
  if (sameYear.some((vintage) => vintage.id !== exceptId)) {
    throw new MedusaError(
      MedusaError.Types.DUPLICATE_ERROR,
      `Le millésime ${year} existe déjà pour cette cuvée.`
    )
  }
}

/** Creates a vintage of a cuvée. Compensation deletes it. */
export const createVintageStep = createStep(
  "create-vintage",
  async (
    { cuvee_id, fields }: { cuvee_id: string; fields: VintageFieldsInput },
    { container }
  ) => {
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    await assertYearFree(wine, cuvee_id, fields.year)
    const vintage = await wine.createVintages({ ...fields, cuvee_id })
    return new StepResponse({ id: vintage.id }, vintage.id)
  },
  async (vintageId, { container }) => {
    if (!vintageId) {
      return
    }
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    await wine.deleteVintages(vintageId)
  }
)

/** Updates a vintage. Compensation restores the previous values. */
export const updateVintageStep = createStep(
  "update-vintage",
  async (
    { id, fields }: { id: string; fields: Partial<VintageFieldsInput> },
    { container }
  ) => {
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    const previous = await wine.retrieveVintage(id)
    if (fields.year !== undefined && fields.year !== previous.year) {
      await assertYearFree(wine, previous.cuvee_id, fields.year, id)
    }
    await wine.updateVintages({ id, ...fields })
    const snapshot: VintageFieldsInput & { id: string } = {
      id,
      year: previous.year,
      abv: previous.abv,
      tasting_eye: previous.tasting_eye,
      tasting_nose: previous.tasting_nose,
      tasting_palate: previous.tasting_palate,
      cellaring_until: previous.cellaring_until,
    }
    return new StepResponse({ id }, snapshot)
  },
  async (snapshot, { container }) => {
    if (!snapshot) {
      return
    }
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    await wine.updateVintages(snapshot)
  }
)

/** Soft-deletes a vintage. Compensation restores it. */
export const softDeleteVintageStep = createStep(
  "soft-delete-vintage",
  async ({ id }: { id: string }, { container }) => {
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    await wine.softDeleteVintages(id)
    return new StepResponse({ id }, id)
  },
  async (vintageId, { container }) => {
    if (!vintageId) {
      return
    }
    const wine = container.resolve<WineModuleService>(WINE_MODULE)
    await wine.restoreVintages(vintageId)
  }
)
