import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { createVisitRequestWorkflow } from "../../../workflows/visit/visit-requests"
import type { StoreCreateVisitRequestType } from "./validators"

/**
 * A visitor asks for a visit date. The request is recorded and the domain is
 * notified; the domain confirms by phone or e-mail.
 */
export const POST = async (
  req: MedusaRequest<StoreCreateVisitRequestType>,
  res: MedusaResponse<{ received: true }>,
) => {
  const { website, ...request } = req.validatedBody
  // A filled honeypot is a bot: answer as usual, record nothing.
  if (!website) {
    await createVisitRequestWorkflow(req.scope).run({ input: request })
  }
  res.status(201).json({ received: true })
}
