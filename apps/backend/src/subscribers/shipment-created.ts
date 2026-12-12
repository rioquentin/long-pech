import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { FulfillmentWorkflowEvents } from "@medusajs/framework/utils"

import { sendFulfillmentEmailWorkflow } from "../workflows/notifications/order-emails"

/** An order left with the carrier: tells the customer. `id`: fulfillment. */
export default async function shipmentCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  if (data.no_notification) {
    return
  }
  await sendFulfillmentEmailWorkflow(container).run({
    input: { fulfillment_id: data.id, moment: "shipped" },
  })
}

export const config: SubscriberConfig = {
  event: FulfillmentWorkflowEvents.SHIPMENT_CREATED,
}
