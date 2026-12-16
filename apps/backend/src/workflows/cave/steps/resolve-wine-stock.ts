import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

/** What the domain did: bottles out, bottles in, or the right count. */
export type WineStockChange = {
  mode: "remove" | "add" | "set"
  quantity: number
}

export type ResolveWineStockInput = {
  variant_id: string
  change: WineStockChange
}

export type ResolvedWineStock = {
  inventory_item_id: string
  location_id: string
  previous: number
  stocked_quantity: number
}

const bottles = (count: number) => `${count} bouteille${count > 1 ? "s" : ""}`

/**
 * Finds the wine's stock at the domain and computes the new count. Refuses a
 * count below zero, and below the bottles already reserved by orders that
 * still have to be prepared.
 */
export const resolveWineStockStep = createStep(
  "resolve-wine-stock",
  async (input: ResolveWineStockInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "product_variant",
      fields: [
        "id",
        "manage_inventory",
        "inventory_items.inventory_item_id",
        "inventory_items.inventory.location_levels.location_id",
        "inventory_items.inventory.location_levels.stocked_quantity",
        "inventory_items.inventory.location_levels.reserved_quantity",
      ],
      filters: { id: input.variant_id },
    })
    const variant = data[0]
    if (!variant) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Vin introuvable.")
    }
    const item = variant.inventory_items?.[0]
    const level = item?.inventory?.location_levels?.[0]
    if (!variant.manage_inventory || !item || !level) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Le stock de ce vin n'est pas suivi.",
      )
    }

    const previous = Number(level.stocked_quantity)
    const reserved = Number(level.reserved_quantity)
    const { mode, quantity } = input.change
    const next =
      mode === "set"
        ? quantity
        : mode === "add"
          ? previous + quantity
          : previous - quantity

    if (next < 0) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `Il n'y a que ${bottles(previous)} de ce vin en cave.`,
      )
    }
    if (next < reserved) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `${bottles(reserved)} de ce vin ${
          reserved > 1 ? "sont réservées" : "est réservée"
        } par des commandes à préparer : le stock ne peut pas descendre en dessous.`,
      )
    }

    const resolved: ResolvedWineStock = {
      inventory_item_id: item.inventory_item_id,
      location_id: level.location_id,
      previous,
      stocked_quantity: next,
    }
    return new StepResponse(resolved)
  },
)
