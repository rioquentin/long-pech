import type { WineColor } from "../../modules/wine/constants"

export type GrapeInput = {
  variety: string
  percentage?: number | null
}

/** Cuvée fields editable from the admin (everything but the links). */
export type CuveeFieldsInput = {
  color: WineColor
  appellation?: string | null
  mention?: string | null
  serving_temperature_min?: number | null
  serving_temperature_max?: number | null
  food_pairings?: string[]
}

export type VintageFieldsInput = {
  year: number
  abv?: number | null
  tasting_eye?: string | null
  tasting_nose?: string | null
  tasting_palate?: string | null
  cellaring_until?: number | null
}
