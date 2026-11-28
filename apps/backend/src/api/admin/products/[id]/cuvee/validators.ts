import { z } from "@medusajs/framework/zod"

import { WINE_COLORS } from "../../../../../modules/wine/constants"

const temperature = z.number().int().min(0).max(25).nullable().optional()
const longText = z.string().trim().max(2000).nullable().optional()

export const AdminUpsertCuvee = z
  .object({
    color: z.enum(WINE_COLORS),
    appellation: z.string().trim().max(120).nullable().optional(),
    mention: z.string().trim().max(120).nullable().optional(),
    serving_temperature_min: temperature,
    serving_temperature_max: temperature,
    food_pairings: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
    grapes: z
      .array(
        z.object({
          variety: z.string().trim().min(1).max(60),
          percentage: z.number().int().min(0).max(100).nullable().optional(),
        })
      )
      .max(12)
      .default([]),
  })
  .refine(
    (cuvee) =>
      cuvee.grapes.reduce((sum, grape) => sum + (grape.percentage ?? 0), 0) <=
      100,
    { message: "Les pourcentages des cépages dépassent 100 %.", path: ["grapes"] }
  )
  .refine(
    (cuvee) =>
      cuvee.serving_temperature_min == null ||
      cuvee.serving_temperature_max == null ||
      cuvee.serving_temperature_min <= cuvee.serving_temperature_max,
    {
      message: "La température minimale dépasse la maximale.",
      path: ["serving_temperature_min"],
    }
  )

export type AdminUpsertCuveeType = z.infer<typeof AdminUpsertCuvee>

const vintageFields = {
  year: z.number().int().min(1900).max(2100),
  abv: z.number().min(0).max(25).nullable().optional(),
  tasting_eye: longText,
  tasting_nose: longText,
  tasting_palate: longText,
  cellaring_until: z.number().int().min(1900).max(2200).nullable().optional(),
}

export const AdminCreateVintage = z.object(vintageFields)
export type AdminCreateVintageType = z.infer<typeof AdminCreateVintage>

export const AdminUpdateVintage = z.object(vintageFields).partial()
export type AdminUpdateVintageType = z.infer<typeof AdminUpdateVintage>

export const AdminSetVariantVintage = z.object({
  vintage_id: z.string().min(1).nullable(),
})
export type AdminSetVariantVintageType = z.infer<typeof AdminSetVariantVintage>
