import type { WineColor } from "../../modules/wine/constants"
import type { AdminProductWineResponse } from "../../modules/wine/types/http"

// Small client for the wine admin API (src/api/admin/products/[id]/...). The
// admin runs on the backend's origin and is authenticated by its session
// cookie, so plain fetch calls with credentials are enough.

export type CuveePayload = {
  color: WineColor
  appellation: string | null
  mention: string | null
  serving_temperature_min: number | null
  serving_temperature_max: number | null
  food_pairings: string[]
  grapes: { variety: string; percentage: number | null }[]
}

export type VintagePayload = {
  year: number
  abv: number | null
  tasting_eye: string | null
  tasting_nose: string | null
  tasting_palate: string | null
  cellaring_until: number | null
}

async function request(
  method: "GET" | "POST" | "DELETE",
  path: string,
  body?: unknown,
): Promise<AdminProductWineResponse> {
  const response = await fetch(path, {
    method,
    credentials: "include",
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const json: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      json && typeof json === "object" && "message" in json
        ? String(json.message).replace(/^Invalid request: /, "")
        : `Erreur ${response.status}`
    throw new Error(message)
  }
  return json as AdminProductWineResponse
}

export const wineApi = {
  get: (productId: string) =>
    request("GET", `/admin/products/${productId}/cuvee`),
  saveCuvee: (productId: string, payload: CuveePayload) =>
    request("POST", `/admin/products/${productId}/cuvee`, payload),
  createVintage: (productId: string, payload: VintagePayload) =>
    request("POST", `/admin/products/${productId}/cuvee/vintages`, payload),
  updateVintage: (
    productId: string,
    vintageId: string,
    payload: VintagePayload,
  ) =>
    request(
      "POST",
      `/admin/products/${productId}/cuvee/vintages/${vintageId}`,
      payload,
    ),
  deleteVintage: (productId: string, vintageId: string) =>
    request(
      "DELETE",
      `/admin/products/${productId}/cuvee/vintages/${vintageId}`,
    ),
  setVariantVintage: (
    productId: string,
    variantId: string,
    vintageId: string | null,
  ) =>
    request(
      "POST",
      `/admin/products/${productId}/variants/${variantId}/vintage`,
      { vintage_id: vintageId },
    ),
}

export const wineQueryKey = (productId: string) =>
  ["product-wine", productId] as const

/** Parses an optional number field; empty means null. */
export function optionalNumber(value: string): number | null {
  const trimmed = value.trim().replace(",", ".")
  if (!trimmed) {
    return null
  }
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

/** Parses an optional text field; empty means null. */
export function optionalText(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}
