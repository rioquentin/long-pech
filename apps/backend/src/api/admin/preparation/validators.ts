import { z } from "@medusajs/framework/zod"

export const AdminShipOrder = z.object({
  tracking_number: z
    .string()
    .trim()
    .max(100, "Numéro de suivi trop long.")
    .optional(),
})

export type AdminShipOrderType = z.infer<typeof AdminShipOrder>
