import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { OrderWorkflowEvents } from "@medusajs/framework/utils"

import { sendFulfillmentEmailWorkflow } from "../workflows/notifications/order-emails"

/** An order is packed: if it is a pickup, the customer can come. */
export default async function orderFulfillmentCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<{
  order_id: string
  fulfillment_id: string
  no_notification?: boolean
}>) {
  if (data.no_notification) {
    return
  }
  await sendFulfillmentEmailWorkflow(container).run({
    input: { fulfillment_id: data.fulfillment_id, moment: "packed" },
  })
}

export const config: SubscriberConfig = {
  event: OrderWorkflowEvents.FULFILLMENT_CREATED,
}
