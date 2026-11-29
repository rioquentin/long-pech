import type { VisitRequestStatus } from "../../modules/visit/constants"
import type {
  AdminVisitRequestListResponse,
  AdminVisitRequestResponse,
} from "../../modules/visit/types/http"

// Small client for the visit requests admin API (src/api/admin/visit-requests).
// The admin is authenticated by its session cookie.

async function request<T>(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<T> {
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
        ? String(json.message)
        : `Erreur ${response.status}`
    throw new Error(message)
  }
  return json as T
}

export const visitApi = {
  list: () =>
    request<AdminVisitRequestListResponse>("GET", "/admin/visit-requests"),
  setStatus: (id: string, status: VisitRequestStatus) =>
    request<AdminVisitRequestResponse>("POST", `/admin/visit-requests/${id}`, {
      status,
    }),
}
