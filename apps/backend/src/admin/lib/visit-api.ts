import type { VisitRequestStatus } from "../../modules/visit/constants"
import type {
  AdminVisitRequestListResponse,
  AdminVisitRequestResponse,
} from "../../modules/visit/types/http"

import { request } from "./http"

// Small client for the visit requests admin API (src/api/admin/visit-requests).

export const visitApi = {
  list: () =>
    request<AdminVisitRequestListResponse>("GET", "/admin/visit-requests"),
  setStatus: (id: string, status: VisitRequestStatus) =>
    request<AdminVisitRequestResponse>("POST", `/admin/visit-requests/${id}`, {
      status,
    }),
}
