import type {
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types"
import {
  AbstractNotificationProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import { createTransport, type Transporter } from "nodemailer"

export type SmtpEmailOptions = {
  host: string
  port: number
  /** Login of the sending service. None for the local test inbox. */
  user?: string
  password?: string
  /** Sender shown to the recipient: `Name <address>`. */
  from: string
}

/**
 * Sends e-mails through any SMTP server: Mailpit in development, the sending
 * service's server in production. Messages arrive already written (see
 * `src/emails`), in `content`.
 */
class SmtpEmailService extends AbstractNotificationProviderService {
  static identifier = "smtp-email"

  private readonly transporter: Transporter
  private readonly from: string

  static validateOptions(options: Record<string, unknown>) {
    for (const name of ["host", "port", "from"]) {
      if (!options[name]) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `SMTP e-mail provider: option "${name}" is missing.`,
        )
      }
    }
  }

  constructor(_container: Record<string, unknown>, options: SmtpEmailOptions) {
    super()
    this.from = options.from
    this.transporter = createTransport({
      host: options.host,
      port: options.port,
      // Port 465 is TLS from the start; the others upgrade with STARTTLS,
      // which is required as soon as there is a password to protect.
      secure: options.port === 465,
      requireTLS: Boolean(options.user) && options.port !== 465,
      auth: options.user
        ? { user: options.user, pass: options.password ?? "" }
        : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    })
  }

  async send(
    notification: ProviderSendNotificationDTO,
  ): Promise<ProviderSendNotificationResultsDTO> {
    const { content, provider_data } = notification
    if (!content?.subject || !content.html) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `E-mail "${notification.template}" has no subject or no content.`,
      )
    }
    const replyTo = provider_data?.reply_to
    const info = await this.transporter.sendMail({
      from: notification.from ?? this.from,
      to: notification.to,
      replyTo: typeof replyTo === "string" ? replyTo : undefined,
      subject: content.subject,
      html: content.html,
      text: content.text,
    })
    return { id: info.messageId }
  }
}

export default SmtpEmailService
