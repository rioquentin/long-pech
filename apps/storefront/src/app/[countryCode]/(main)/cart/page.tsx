import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCart } from "@lib/data/cart"
import { listCuveeRanges, type WineColor } from "@lib/data/cuvees"
import { retrieveCustomer } from "@lib/data/customer"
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
  const [customer, ranges] = await Promise.all([
    retrieveCustomer(),
    listCuveeRanges(countryCode),
  ])
  const colors: Record<string, WineColor> = Object.fromEntries(
    ranges.flatMap((range) =>
      range.cuvees.map((cuvee) => [cuvee.handle, cuvee.color])
    )
  )

  return <CartTemplate cart={cart} customer={customer} colors={colors} />
}
