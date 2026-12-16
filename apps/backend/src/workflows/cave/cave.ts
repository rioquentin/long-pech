import {
  updateInventoryLevelsWorkflow,
  updateProductsWorkflow,
  updateProductVariantsWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { ProductStatus } from "@medusajs/framework/utils"

import { cartonPriceSet } from "../../lib/carton-prices"
import {
  resolveWineStockStep,
  type ResolveWineStockInput,
} from "./steps/resolve-wine-stock"

/**
 * The domain's three actions on its wines, from the admin page "Cave": change
 * a wine's stock, its bottle price, and put a cuvée on sale or take it off.
 */

/** Bottles sold at the cellar door or by phone, a delivery, a recount. */
export const changeWineStockWorkflow = createWorkflow(
  "change-wine-stock",
  (input: ResolveWineStockInput) => {
    const stock = resolveWineStockStep(input)
    const updates = transform({ stock }, ({ stock }) => [
      {
        inventory_item_id: stock.inventory_item_id,
        location_id: stock.location_id,
        stocked_quantity: stock.stocked_quantity,
      },
    ])
    updateInventoryLevelsWorkflow.runAsStep({ input: { updates } })
    return new WorkflowResponse(
      transform({ input, stock }, ({ input, stock }) => ({
        variant_id: input.variant_id,
        previous: stock.previous,
        stocked_quantity: stock.stocked_quantity,
      })),
    )
  },
)

export type SetWinePriceInput = {
  variant_id: string
  /** Price of one bottle, in euros VAT included. */
  price: number
}

/** New bottle price; the carton prices follow with the same discounts. */
export const setWinePriceWorkflow = createWorkflow(
  "set-wine-price",
  (input: SetWinePriceInput) => {
    const productVariants = transform({ input }, ({ input }) => [
      { id: input.variant_id, prices: cartonPriceSet(input.price) },
    ])
    updateProductVariantsWorkflow.runAsStep({
      input: { product_variants: productVariants },
    })
    return new WorkflowResponse(input)
  },
)

export type SetCuveeOnSaleInput = {
  product_id: string
  on_sale: boolean
}

/** A cuvée taken off sale is a draft product: the shop no longer shows it. */
export const setCuveeOnSaleWorkflow = createWorkflow(
  "set-cuvee-on-sale",
  (input: SetCuveeOnSaleInput) => {
    const update = transform({ input }, ({ input }) => ({
      selector: { id: input.product_id },
      update: {
        status: input.on_sale ? ProductStatus.PUBLISHED : ProductStatus.DRAFT,
      },
    }))
    updateProductsWorkflow.runAsStep({ input: update })
    return new WorkflowResponse(input)
  },
)
