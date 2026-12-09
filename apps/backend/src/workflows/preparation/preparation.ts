import {
  createOrderFulfillmentWorkflow,
  createOrderShipmentWorkflow,
  markOrderFulfillmentAsDeliveredWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { resolveOrderPreparationStep } from "./steps/resolve-order-preparation"

/**
 * The domain's three actions on an order, from the admin page "À préparer".
 * Each one checks where the order stands first, then uses Medusa's own order
 * workflows, so the order's fulfillment status stays the native one.
 */

export type ShipOrderInput = {
  order_id: string
  /** Carrier tracking number, when the domain has one. */
  tracking_number?: string
}

/** Home delivery: the whole order is packed and handed to the carrier. */
export const shipOrderWorkflow = createWorkflow(
  "ship-order",
  (input: ShipOrderInput) => {
    const preparation = resolveOrderPreparationStep({
      order_id: input.order_id,
      expect: "to_prepare",
    })
    const fulfillment = createOrderFulfillmentWorkflow.runAsStep({
      input: { order_id: input.order_id, items: preparation.items },
    })
    const shipment = transform(
      { input, preparation, fulfillment },
      ({ input, preparation, fulfillment }) => ({
        order_id: input.order_id,
        fulfillment_id: fulfillment.id,
        items: preparation.items,
        labels: input.tracking_number
          ? [
              {
                tracking_number: input.tracking_number,
                tracking_url: "",
                label_url: "",
              },
            ]
          : [],
      }),
    )
    createOrderShipmentWorkflow.runAsStep({ input: shipment })
    return new WorkflowResponse(fulfillment)
  },
)

/** Pickup: the order is packed and waits for the customer at the domain. */
export const markOrderReadyForPickupWorkflow = createWorkflow(
  "mark-order-ready-for-pickup",
  (input: { order_id: string }) => {
    const preparation = resolveOrderPreparationStep({
      order_id: input.order_id,
      expect: "to_prepare",
    })
    const fulfillment = createOrderFulfillmentWorkflow.runAsStep({
      input: { order_id: input.order_id, items: preparation.items },
    })
    return new WorkflowResponse(fulfillment)
  },
)

/** Pickup: the customer came and took the order. */
export const markOrderPickedUpWorkflow = createWorkflow(
  "mark-order-picked-up",
  (input: { order_id: string }) => {
    const preparation = resolveOrderPreparationStep({
      order_id: input.order_id,
      expect: "awaiting_pickup",
    })
    // The step has checked that a fulfillment waits for pickup.
    const delivered = transform({ preparation }, ({ preparation }) => ({
      orderId: preparation.order_id,
      fulfillmentId: preparation.fulfillment_id as string,
    }))
    markOrderFulfillmentAsDeliveredWorkflow.runAsStep({ input: delivered })
    return new WorkflowResponse(preparation)
  },
)
