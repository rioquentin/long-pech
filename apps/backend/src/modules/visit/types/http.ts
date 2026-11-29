import type { VisitFormula, VisitRequestStatus } from "../constants"

/** A visit request as the admin API returns it. */
export type AdminVisitRequest = {
  id: string
  formula: VisitFormula
  name: string
  email: string
  phone: string | null
  preferred_date: string | null
  party_size: number
  message: string | null
  status: VisitRequestStatus
  created_at: string
}

export type AdminVisitRequestListResponse = {
  visit_requests: AdminVisitRequest[]
}

export type AdminVisitRequestResponse = {
  visit_request: AdminVisitRequest
}
