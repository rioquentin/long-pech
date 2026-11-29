import { Metadata } from "next"

import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "next/navigation"
import { listOrders } from "@lib/data/orders"
import TransferRequestForm from "@modules/account/components/transfer-request-form"
import AccountPageHeader from "@modules/account/components/page-header"

export const metadata: Metadata = {
  title: "Commandes | Domaine de Long-Pech",
  description: "Vos commandes passées.",
}

export default async function Orders() {
  const orders = await listOrders()

  if (!orders) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <AccountPageHeader title="Commandes">
        Vos commandes et leur suivi.
      </AccountPageHeader>
      <div>
        <OrderOverview orders={orders} />
        <TransferRequestForm />
      </div>
    </div>
  )
}
