import { model } from "@medusajs/framework/utils"

import Cuvee from "./cuvee"

/** One grape variety in a cuvée's blend, with its share when known. */
const CuveeGrape = model.define("cuvee_grape", {
  id: model.id({ prefix: "cgrp" }).primaryKey(),
  variety: model.text(),
  /** Share of the blend, in %. */
  percentage: model.number().nullable(),
  /** Display order in the blend (largest share first, by convention). */
  rank: model.number().default(0),
  cuvee: model.belongsTo(() => Cuvee, { mappedBy: "grapes" }),
})

export default CuveeGrape
