import { z } from "@medusajs/framework/zod"

import { VISIT_REQUEST_STATUSES } from "../../../modules/visit/constants"

export const AdminUpdateVisitRequest = z.object({
  status: z.enum(VISIT_REQUEST_STATUSES),
})

export type AdminUpdateVisitRequestType = z.infer<
  typeof AdminUpdateVisitRequest
>
