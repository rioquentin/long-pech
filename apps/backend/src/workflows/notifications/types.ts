import type { EmailContent } from "../../emails/layout"

/** An e-mail to hand to Medusa's `sendNotificationsStep`. */
export type EmailNotification = {
  to: string
  channel: "email"
  template: string
  content: EmailContent
  provider_data?: { reply_to: string }
  trigger_type: string
  resource_type: string
  resource_id: string
  /** One e-mail per key, even if the event is handled twice. */
  idempotency_key: string
}
