import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { AuthWorkflowEvents } from "@medusajs/framework/utils"

import { sendPasswordResetEmailWorkflow } from "../workflows/notifications/password-reset-email"

/**
 * A customer or an admin user asked for a new password. Medusa only emits
 * this for an address that has an account.
 */
export default async function passwordResetHandler({
  event: { data },
  container,
}: SubscriberArgs<{ entity_id: string; token: string; actor_type: string }>) {
  const { actor_type, entity_id, token } = data
  if (actor_type !== "customer" && actor_type !== "user") {
    return
  }
  await sendPasswordResetEmailWorkflow(container).run({
    input: { actor_type, email: entity_id, token },
  })
}

export const config: SubscriberConfig = {
  event: AuthWorkflowEvents.PASSWORD_RESET,
}
