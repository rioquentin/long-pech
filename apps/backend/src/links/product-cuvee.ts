import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"

import WineModule from "../modules/wine"

/** A product is one cuvée; deleting the product deletes its cuvée. */
export default defineLink(ProductModule.linkable.product, {
  linkable: WineModule.linkable.cuvee,
  deleteCascade: true,
})
