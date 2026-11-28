import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

export type ProductWineState = {
  product_id: string
  cuvee_id: string | null
  vintage_ids: string[]
  /** Every variant of the product, with the vintage it is linked to. */
  variants: { id: string; vintage_id: string | null }[]
}

/**
 * Reads a product's wine data (cuvée, vintages, variant links). Used by the
 * workflows to check that what they touch belongs to the product.
 */
export const resolveProductWineStep = createStep(
  "resolve-product-wine",
  async ({ product_id }: { product_id: string }, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "product",
      fields: [
        "id",
        "cuvee.id",
        "cuvee.vintages.id",
        "variants.id",
        "variants.vintage.id",
      ],
      filters: { id: product_id },
    })
    const product = data[0]
    if (!product) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Produit ${product_id} introuvable.`
      )
    }
    const state: ProductWineState = {
      product_id,
      cuvee_id: product.cuvee?.id ?? null,
      vintage_ids: (product.cuvee?.vintages ?? []).flatMap((vintage) =>
        vintage ? [vintage.id] : []
      ),
      variants: (product.variants ?? []).flatMap((variant) =>
        variant
          ? [{ id: variant.id, vintage_id: variant.vintage?.id ?? null }]
          : []
      ),
    }
    return new StepResponse(state)
  }
)

export type ValidateProductWineInput = {
  state: ProductWineState
  /** The product must already have a cuvée. */
  require_cuvee?: boolean
  /** This vintage must belong to the product's cuvée. */
  vintage_id?: string | null
  /** This variant must belong to the product. */
  variant_id?: string
}

/**
 * Checks that what a workflow is about to touch belongs to the product. Kept
 * in a step so a failure stops the workflow cleanly.
 */
export const validateProductWineStep = createStep(
  "validate-product-wine",
  async (input: ValidateProductWineInput) => {
    const { state } = input
    if (input.require_cuvee && !state.cuvee_id) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Ce produit n'a pas encore de fiche vin : enregistrez d'abord la cuvée."
      )
    }
    if (input.vintage_id && !state.vintage_ids.includes(input.vintage_id)) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Le millésime ${input.vintage_id} n'appartient pas à ce produit.`
      )
    }
    if (
      input.variant_id &&
      !state.variants.some((variant) => variant.id === input.variant_id)
    ) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `La variante ${input.variant_id} n'appartient pas à ce produit.`
      )
    }
    return new StepResponse(undefined)
  }
)
