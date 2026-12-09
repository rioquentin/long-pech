import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import PaymentDetails from "@modules/order/components/payment-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import { HttpTypes } from "@medusajs/types"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

/** The page after payment: thanks, the order, delivery and payment. */
export default function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  return (
    <article className="bg-craie bg-grain font-text text-encre">
      <div
        className="content-container flex max-w-3xl flex-col gap-y-8 pb-28 pt-12 lg:pt-20"
        data-testid="order-complete-container"
      >
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
            Commande enregistrée
          </p>
          <h1 className="mt-4 font-display text-[2.6rem] leading-[1.05] lg:text-[3.4rem]">
            Merci.
          </h1>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-encre-2">
            Le domaine prépare vos bouteilles et vous écrit dès qu&apos;elles
            partent, ou dès qu&apos;elles vous attendent au domaine.
          </p>
        </header>
        <OrderDetails order={order} />
        <section>
          <h2 className="font-display text-[1.8rem] leading-tight">
            Récapitulatif
          </h2>
          <div className="mt-4">
            <Items order={order} />
          </div>
          <div className="mt-6">
            <CartTotals totals={order} />
          </div>
        </section>
        <ShippingDetails order={order} />
        <PaymentDetails order={order} />
        <Help />
      </div>
    </article>
  )
}
