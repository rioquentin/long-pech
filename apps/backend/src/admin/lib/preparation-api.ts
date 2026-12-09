import type {
  AdminPreparationActionResponse,
  AdminPreparationListResponse,
} from "../../api/admin/preparation/types"
import { request } from "./http"

// Client for the order preparation admin API (src/api/admin/preparation).

export const preparationApi = {
  list: () =>
    request<AdminPreparationListResponse>("GET", "/admin/preparation"),
  ship: (id: string, trackingNumber: string) =>
    request<AdminPreparationActionResponse>(
      "POST",
      `/admin/preparation/${id}/ship`,
      trackingNumber ? { tracking_number: trackingNumber } : {},
    ),
  ready: (id: string) =>
    request<AdminPreparationActionResponse>(
      "POST",
      `/admin/preparation/${id}/ready`,
    ),
  pickedUp: (id: string) =>
    request<AdminPreparationActionResponse>(
      "POST",
      `/admin/preparation/${id}/picked-up`,
    ),
}
