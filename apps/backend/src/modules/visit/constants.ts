/** Visit formulas offered by the domain (see the storefront's /visites page). */
export const VISIT_FORMULAS = ["tasting", "pass_vigneron", "group"] as const

export type VisitFormula = (typeof VISIT_FORMULAS)[number]

export const VISIT_FORMULA_LABELS: Record<VisitFormula, string> = {
  tasting: "Dégustation au caveau",
  pass_vigneron: "Pass Vigneron",
  group: "Visite de groupe",
}

/** A request is new until the domain confirms the date or declines it. */
export const VISIT_REQUEST_STATUSES = ["new", "confirmed", "declined"] as const

export type VisitRequestStatus = (typeof VISIT_REQUEST_STATUSES)[number]

export const VISIT_REQUEST_STATUS_LABELS: Record<VisitRequestStatus, string> = {
  new: "Nouvelle",
  confirmed: "Confirmée",
  declined: "Refusée",
}

/** Event emitted when a visitor sends a request. */
export const VISIT_REQUEST_CREATED = "visit_request.created"

/** Largest group the domain welcomes (visites de groupe : 6 à 20 personnes). */
export const MAX_GROUP_SIZE = 20
