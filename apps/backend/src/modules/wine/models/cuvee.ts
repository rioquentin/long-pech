import { model } from "@medusajs/framework/utils"

import { WINE_COLORS } from "../constants"
import CuveeGrape from "./cuvee-grape"
import Vintage from "./vintage"

/**
 * A cuvée: what stays the same from one vintage to the next. Linked one to one
 * to a Medusa product (see src/links/product-cuvee.ts).
 */
const Cuvee = model
  .define("cuvee", {
    id: model.id({ prefix: "cuv" }).primaryKey(),
    color: model.enum([...WINE_COLORS]),
    /** e.g. "AOP Gaillac", "IGP Côtes du Tarn"; null for a wine without one. */
    appellation: model.text().nullable(),
    /** Appellation mention, e.g. "Premières côtes", "Doux", "Méthode ancestrale". */
    mention: model.text().nullable(),
    /** Serving temperature range, in °C. */
    serving_temperature_min: model.number().nullable(),
    serving_temperature_max: model.number().nullable(),
    food_pairings: model.array().default([]),
    grapes: model.hasMany(() => CuveeGrape, { mappedBy: "cuvee" }),
    vintages: model.hasMany(() => Vintage, { mappedBy: "cuvee" }),
  })
  .cascades({ delete: ["grapes", "vintages"] })

export default Cuvee
