import type {
  AdminCaveResponse,
  AdminCaveStockResponse,
} from "../../api/admin/cave/types"
import { request } from "./http"

// Client for the domain's cellar admin API (src/api/admin/cave).

export type StockMode = "remove" | "add" | "set"

export const caveApi = {
  list: () => request<AdminCaveResponse>("GET", "/admin/cave"),
  changeStock: (variantId: string, mode: StockMode, quantity: number) =>
    request<AdminCaveStockResponse>(
      "POST",
      `/admin/cave/variants/${variantId}/stock`,
      { mode, quantity },
    ),
  setPrice: (variantId: string, price: number) =>
    request<{ variant_id: string; price: number }>(
      "POST",
      `/admin/cave/variants/${variantId}/price`,
      { price },
    ),
  setOnSale: (productId: string, onSale: boolean) =>
    request<{ product_id: string; on_sale: boolean }>(
      "POST",
      `/admin/cave/products/${productId}/on-sale`,
      { on_sale: onSale },
    ),
}
