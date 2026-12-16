import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import {
  REMINDER_METADATA_KEY,
  sendAbandonedCartReminderWorkflow,
} from "../workflows/carts/send-abandoned-cart-reminder"

/** A cart untouched for this long is reminded... */
const REMIND_AFTER_MS = 3 * 60 * 60 * 1000
/** ...unless it is older than this (old carts at the first run, for instance). */
const GIVE_UP_AFTER_MS = 3 * 24 * 60 * 60 * 1000

/**
 * Every 15 minutes: one e-mail to each customer who left a cart with an
 * address and wines, without paying, 3 hours ago or more.
 */
export default async function remindAbandonedCarts(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const now = Date.now()

  const { data: carts } = await query.graph({
    entity: "cart",
    fields: ["id", "email", "metadata"],
    filters: {
      completed_at: null,
      updated_at: {
        $lt: new Date(now - REMIND_AFTER_MS),
        $gt: new Date(now - GIVE_UP_AFTER_MS),
      },
    },
  })
  const due = carts.filter(
    (cart) => cart.email && !cart.metadata?.[REMINDER_METADATA_KEY],
  )

  for (const cart of due) {
    try {
      await sendAbandonedCartReminderWorkflow(container).run({
        input: { cart_id: cart.id },
      })
    } catch (error) {
      logger.error(
        `Abandoned cart reminder failed for ${cart.id}: ${String(error)}`,
      )
    }
  }
}

export const config = {
  name: "abandoned-cart-reminders",
  schedule: "*/15 * * * *",
}
