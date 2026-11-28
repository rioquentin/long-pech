import { model } from "@medusajs/framework/utils"

import Cuvee from "./cuvee"

/**
 * One vintage (millésime) of a cuvée: what changes every year. Product variants
 * (vintage x format) are linked to it (see src/links/product-variant-vintage.ts).
 */
const Vintage = model
  .define("vintage", {
    id: model.id({ prefix: "vint" }).primaryKey(),
    year: model.number(),
    /** Alcohol by volume, in % vol. */
    abv: model.float().nullable(),
    tasting_eye: model.text().nullable(),
    tasting_nose: model.text().nullable(),
    tasting_palate: model.text().nullable(),
    /** Last year the wine is best drunk in. */
    cellaring_until: model.number().nullable(),
    cuvee: model.belongsTo(() => Cuvee, { mappedBy: "vintages" }),
  })
  .indexes([
    {
      on: ["cuvee_id", "year"],
      unique: true,
      where: "deleted_at IS NULL",
    },
  ])

export default Vintage
