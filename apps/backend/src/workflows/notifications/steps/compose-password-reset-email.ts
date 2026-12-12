import { createHash } from "node:crypto"

import { AuthWorkflowEvents } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

import { passwordResetEmail } from "../../../emails/account"
import { DOMAIN_CONTACT } from "../../../lib/domain"
import { adminUrl, storefrontUrl } from "../../../lib/urls"
import type { EmailNotification } from "../types"

export type ComposePasswordResetEmailInput = {
  /** Who signs in: a customer on the site, or a user of the admin. */
  actor_type: "customer" | "user"
  email: string
  /** Medusa's single-use reset token. */
  token: string
}

/**
 * Writes the e-mail holding the link to the "new password" page: the site's for
 * a customer, Medusa's own for a user of the admin.
 */
export const composePasswordResetEmailStep = createStep(
  "compose-password-reset-email",
  async ({ actor_type, email, token }: ComposePasswordResetEmailInput) => {
    const admin = actor_type === "user"
    const page = admin
      ? `${adminUrl()}/reset-password`
      : `${storefrontUrl()}/fr/nouveau-mot-de-passe`
    const url = `${page}?token=${encodeURIComponent(token)}`
    // The key is stored with the notification: a hash, never the token.
    const key = createHash("sha256").update(token).digest("hex")
    const emails: EmailNotification[] = [
      {
        to: email,
        channel: "email",
        template: "password-reset",
        content: passwordResetEmail(url, { admin }),
        provider_data: admin ? undefined : { reply_to: DOMAIN_CONTACT.email },
        trigger_type: AuthWorkflowEvents.PASSWORD_RESET,
        resource_type: actor_type,
        resource_id: email,
        idempotency_key: `password-reset-${key}`,
      },
    ]
    return new StepResponse(emails)
  },
)
