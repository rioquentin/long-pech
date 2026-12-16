import { sendNotificationsStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, when } from "@medusajs/framework/workflows-sdk"

import {
  composeFulfillmentEmailStep,
  composeOrderCanceledEmailStep,
  composeOrderPlacedEmailsStep,
  composeOrderTransferEmailStep,
  type ComposeFulfillmentEmailInput,
  type ComposeOrderTransferEmailInput,
} from "./steps/compose-order-emails"

// When the mail server does not answer, try again every minute for a while.
// Only the e-mails not sent yet go out again (see their `idempotency_key`).
const RETRY = { maxRetries: 10, retryInterval: 60 }

/** New order: confirmation to the customer, alert to the domain. */
export const sendOrderPlacedEmailsWorkflow = createWorkflow(
  "send-order-placed-emails",
  (input: { order_id: string }) => {
    const emails = composeOrderPlacedEmailsStep(input)
    sendNotificationsStep(emails).config(RETRY)
  },
)

/** Order shipped, or ready for pickup: tells the customer. */
export const sendFulfillmentEmailWorkflow = createWorkflow(
  "send-fulfillment-email",
  (input: ComposeFulfillmentEmailInput) => {
    const emails = composeFulfillmentEmailStep(input)
    when({ emails }, ({ emails }) => emails.length > 0).then(() => {
      sendNotificationsStep(emails).config(RETRY)
    })
  },
)

/** Order canceled by the domain: tells the customer. */
export const sendOrderCanceledEmailWorkflow = createWorkflow(
  "send-order-canceled-email",
  (input: { order_id: string }) => {
    const emails = composeOrderCanceledEmailStep(input)
    sendNotificationsStep(emails).config(RETRY)
  },
)

/** Request to attach a guest order to an account: asks the order's address. */
export const sendOrderTransferEmailWorkflow = createWorkflow(
  "send-order-transfer-email",
  (input: ComposeOrderTransferEmailInput) => {
    const emails = composeOrderTransferEmailStep(input)
    sendNotificationsStep(emails)
  },
)
