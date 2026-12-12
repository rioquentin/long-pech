import { sendNotificationsStep } from "@medusajs/medusa/core-flows"
import { createWorkflow } from "@medusajs/framework/workflows-sdk"

import {
  composePasswordResetEmailStep,
  type ComposePasswordResetEmailInput,
} from "./steps/compose-password-reset-email"

/**
 * Sends a customer or an admin user the link to choose a new password. Retries stop well
 * before the link expires (15 minutes).
 */
export const sendPasswordResetEmailWorkflow = createWorkflow(
  "send-password-reset-email",
  (input: ComposePasswordResetEmailInput) => {
    const emails = composePasswordResetEmailStep(input)
    sendNotificationsStep(emails).config({ maxRetries: 5, retryInterval: 60 })
  },
)
