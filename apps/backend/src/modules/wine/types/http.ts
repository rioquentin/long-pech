import type { WineColor } from "../constants"

// Shapes of the wine admin API responses, shared with the admin widget.

export type AdminWineGrape = {
  id: string
  variety: string
  percentage: number | null
  rank: number
}

export type AdminWineVintage = {
  id: string
  year: number
  abv: number | null
  tasting_eye: string | null
  tasting_nose: string | null
  tasting_palate: string | null
  cellaring_until: number | null
}

export type AdminWineCuvee = {
  id: string
  color: WineColor
  appellation: string | null
  mention: string | null
  serving_temperature_min: number | null
  serving_temperature_max: number | null
  food_pairings: string[]
  grapes: AdminWineGrape[]
  vintages: AdminWineVintage[]
}

export type AdminWineVariant = {
  id: string
  title: string
  vintage_id: string | null
}

/** GET /admin/products/:id/cuvee, and the response of every wine mutation. */
export type AdminProductWineResponse = {
  cuvee: AdminWineCuvee | null
  variants: AdminWineVariant[]
}
