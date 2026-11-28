import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"

import WineModule from "../modules/wine"

/**
 * Each variant (vintage x format) points to its vintage; a vintage is shared by
 * the variants of every format.
 */
export default defineLink(
  { linkable: ProductModule.linkable.productVariant, isList: true },
  WineModule.linkable.vintage
)
