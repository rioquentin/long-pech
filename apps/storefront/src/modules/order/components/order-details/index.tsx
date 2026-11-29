import { HttpTypes } from "@medusajs/types"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const FULFILLMENT_STATUS: Record<string, string> = {
  not_fulfilled: "En préparation",
  partially_fulfilled: "Partiellement préparée",
  fulfilled: "Prête",
  partially_shipped: "Partiellement expédiée",
  shipped: "Expédiée",
  partially_delivered: "Partiellement livrée",
  delivered: "Livrée",
  canceled: "Annulée",
}

const PAYMENT_STATUS: Record<string, string> = {
  not_paid: "Non payée",
  awaiting: "En attente",
  authorized: "Autorisé",
  partially_authorized: "Partiellement autorisé",
  captured: "Payée",
  partially_captured: "Partiellement payée",
  refunded: "Remboursée",
  partially_refunded: "Partiellement remboursée",
  canceled: "Annulé",
  requires_action: "Action requise",
}

const formatDate = (date: string | Date) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(date))

/** Order number, date, confirmation address and, optionally, its statuses. */
const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  return (
    <div className="font-text text-[15px] text-encre-2">
      <p className="font-display text-[1.45rem] text-encre">
        Commande n° <span data-testid="order-id">{order.display_id}</span>
      </p>
      <p className="mt-2">
        Passée le{" "}
        <span className="text-encre" data-testid="order-date">
          {formatDate(order.created_at)}
        </span>
        . La confirmation a été envoyée à{" "}
        <span className="text-encre" data-testid="order-email">
          {order.email}
        </span>
        .
      </p>

      {showStatus && (
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[14px]">
          <div className="flex gap-x-2">
            <dt>Commande :</dt>
            <dd className="text-encre" data-testid="order-status">
              {FULFILLMENT_STATUS[order.fulfillment_status] ??
                order.fulfillment_status}
            </dd>
          </div>
          <div className="flex gap-x-2">
            <dt>Paiement :</dt>
            <dd className="text-encre" data-testid="order-payment-status">
              {PAYMENT_STATUS[order.payment_status] ?? order.payment_status}
            </dd>
          </div>
        </dl>
      )}
    </div>
  )
}

export default OrderDetails
