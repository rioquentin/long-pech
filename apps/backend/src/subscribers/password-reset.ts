import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { AuthWorkflowEvents } from "@medusajs/framework/utils"

import { sendPasswordResetEmailWorkflow } from "../workflows/notifications/password-reset-email"

/**
 * A customer asked for a new password. Medusa only emits this for an address
 * that has an account. Admin users ("user") are not handled here.
 */
export default async function passwordResetHandler({
  event: { data },
  container,
}: SubscriberArgs<{ entity_id: string; token: string; actor_type: string }>) {
  if (data.actor_type !== "customer") {
    return
  }
  await sendPasswordResetEmailWorkflow(container).run({
    input: { email: data.entity_id, token: data.token },
  })
}

export const config: SubscriberConfig = {
  event: AuthWorkflowEvents.PASSWORD_RESET,
}
