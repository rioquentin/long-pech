import { emitEventStep } from "@medusajs/medusa/core-flows"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { VISIT_REQUEST_CREATED } from "../../modules/visit/constants"
import {
  createVisitRequestStep,
  updateVisitRequestStatusStep,
  type CreateVisitRequestInput,
  type UpdateVisitRequestStatusInput,
} from "./steps/visit-request-steps"

/**
 * Records a visitor's request for a visit, then emits
 * `visit_request.created` so the domain is notified.
 */
export const createVisitRequestWorkflow = createWorkflow(
  "create-visit-request",
  (input: CreateVisitRequestInput) => {
    const request = createVisitRequestStep(input)
    const eventData = transform({ request }, ({ request }) => ({
      id: request.id,
    }))
    emitEventStep({ eventName: VISIT_REQUEST_CREATED, data: eventData })
    return new WorkflowResponse(request)
  },
)

/** Marks a request as confirmed or declined (or back to new). */
export const updateVisitRequestStatusWorkflow = createWorkflow(
  "update-visit-request-status",
  (input: UpdateVisitRequestStatusInput) => {
    const request = updateVisitRequestStatusStep(input)
    return new WorkflowResponse(request)
  },
)
