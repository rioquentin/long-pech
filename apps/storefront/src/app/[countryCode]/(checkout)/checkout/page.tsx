import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Commande | Domaine de Long-Pech",
  robots: { index: false },
}

export default async function Checkout(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const cart = await retrieveCart()

  // Nothing to pay for: back to the cart, which says so.
  if (!cart?.items?.length) {
    redirect(`/${countryCode}/cart`)
  }

  const customer = await retrieveCustomer()

  return (
    <div className="content-container pb-20 pt-10 lg:pt-14">
      <h1 className="font-display text-[2.4rem] leading-tight lg:text-[3rem]">
        Commande
      </h1>
      <div className="mt-8 grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_400px] xl:gap-x-24">
        <PaymentWrapper cart={cart}>
          <CheckoutForm cart={cart} customer={customer} />
        </PaymentWrapper>
        <div className="order-first lg:order-none">
          <CheckoutSummary cart={cart} />
        </div>
      </div>
    </div>
  )
}
