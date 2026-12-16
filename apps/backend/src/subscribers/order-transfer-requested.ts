import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { OrderWorkflowEvents } from "@medusajs/framework/utils"

import { sendOrderTransferEmailWorkflow } from "../workflows/notifications/order-emails"

/**
 * A signed-in customer asked to attach a guest order to their account: the
 * order's address gets the link to accept or decline.
 */
export default async function orderTransferRequestedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string; order_change_id: string }>) {
  await sendOrderTransferEmailWorkflow(container).run({
    input: { order_id: data.id, order_change_id: data.order_change_id },
  })
}

export const config: SubscriberConfig = {
  event: OrderWorkflowEvents.TRANSFER_REQUESTED,
}
