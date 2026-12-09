import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCart } from "@lib/data/cart"
import { listCuveeRanges, type WineColor } from "@lib/data/cuvees"
import { retrieveCustomer } from "@lib/data/customer"
import { estimateHomeDelivery } from "@lib/data/fulfillment"
import CartTemplate from "@modules/cart/templates"

export const metadata: Metadata = {
  title: "Panier | Domaine de Long-Pech",
  description: "Les vins de votre panier.",
}

export default async function Cart(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const cart = await retrieveCart().catch((error) => {
    console.error(error)
    return notFound()
  })
  const [customer, ranges, homeDelivery] = await Promise.all([
    retrieveCustomer(),
    listCuveeRanges(countryCode),
    cart?.items?.length ? estimateHomeDelivery(cart.id) : null,
  ])
  const colors: Record<string, WineColor> = Object.fromEntries(
    ranges.flatMap((range) =>
      range.cuvees.map((cuvee) => [cuvee.handle, cuvee.color])
    )
  )

  return (
    <CartTemplate
      cart={cart}
      customer={customer}
      colors={colors}
      homeDelivery={homeDelivery}
    />
  )
}
