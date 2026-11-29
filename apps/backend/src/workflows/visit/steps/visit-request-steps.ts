import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { VISIT_MODULE } from "../../../modules/visit"
import type {
  VisitFormula,
  VisitRequestStatus,
} from "../../../modules/visit/constants"
import type VisitModuleService from "../../../modules/visit/service"

export type CreateVisitRequestInput = {
  formula: VisitFormula
  name: string
  email: string
  phone: string | null
  preferred_date: string | null
  party_size: number
  message: string | null
}

/** Records a visit request. Compensation deletes it. */
export const createVisitRequestStep = createStep(
  "create-visit-request",
  async (input: CreateVisitRequestInput, { container }) => {
    const visits = container.resolve<VisitModuleService>(VISIT_MODULE)
    const request = await visits.createVisitRequests(input)
    return new StepResponse({ id: request.id }, request.id)
  },
  async (requestId, { container }) => {
    if (!requestId) {
      return
    }
    const visits = container.resolve<VisitModuleService>(VISIT_MODULE)
    await visits.deleteVisitRequests(requestId)
  },
)

export type UpdateVisitRequestStatusInput = {
  id: string
  status: VisitRequestStatus
}

/** Changes a request's status. Compensation restores the previous one. */
export const updateVisitRequestStatusStep = createStep(
  "update-visit-request-status",
  async ({ id, status }: UpdateVisitRequestStatusInput, { container }) => {
    const visits = container.resolve<VisitModuleService>(VISIT_MODULE)
    const previous = await visits.retrieveVisitRequest(id)
    await visits.updateVisitRequests({ id, status })
    return new StepResponse({ id }, { id, status: previous.status })
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    const visits = container.resolve<VisitModuleService>(VISIT_MODULE)
    await visits.updateVisitRequests(previous)
  },
)
