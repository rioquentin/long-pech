import { createHash } from "node:crypto"

import { AuthWorkflowEvents } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { passwordResetEmail } from "../../../emails/account"
import { DOMAIN_CONTACT } from "../../../lib/domain"
import { storefrontUrl } from "../../../lib/urls"
import type { EmailNotification } from "../types"

export type ComposePasswordResetEmailInput = {
  email: string
  /** Medusa's single-use reset token. */
  token: string
}

/** Writes the e-mail holding the link to the "new password" page. */
export const composePasswordResetEmailStep = createStep(
  "compose-password-reset-email",
  async ({ email, token }: ComposePasswordResetEmailInput) => {
    const url = `${storefrontUrl()}/fr/nouveau-mot-de-passe?token=${encodeURIComponent(token)}`
    // The key is stored with the notification: a hash, never the token.
    const key = createHash("sha256").update(token).digest("hex")
    const emails: EmailNotification[] = [
      {
        to: email,
        channel: "email",
        template: "password-reset",
        content: passwordResetEmail(url),
        provider_data: { reply_to: DOMAIN_CONTACT.email },
        trigger_type: AuthWorkflowEvents.PASSWORD_RESET,
        resource_type: "customer",
        resource_id: email,
        idempotency_key: `password-reset-${key}`,
      },
    ]
    return new StepResponse(emails)
  },
)
