import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

import Divider from "@modules/common/components/divider"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  return (
    <div>
      <h2 className="flex flex-row font-display text-[2.2rem] leading-tight my-6">
        Livraison
      </h2>
      <div className="flex items-start gap-x-8">
        <div
          className="flex flex-col w-1/3"
          data-testid="shipping-address-summary"
        >
          <p className="text-[15px] font-semibold text-encre mb-1">
            Adresse de livraison
          </p>
          <p className="text-[15px] text-encre-2">
            {order.shipping_address?.first_name}{" "}
            {order.shipping_address?.last_name}
          </p>
          <p className="text-[15px] text-encre-2">
            {order.shipping_address?.address_1}{" "}
            {order.shipping_address?.address_2}
          </p>
          <p className="text-[15px] text-encre-2">
            {order.shipping_address?.postal_code} {order.shipping_address?.city}
          </p>
        </div>

        <div
          className="flex flex-col w-1/3 "
          data-testid="shipping-contact-summary"
        >
          <p className="text-[15px] font-semibold text-encre mb-1">Contact</p>
          <p className="text-[15px] text-encre-2">
            {order.shipping_address?.phone}
          </p>
          <p className="text-[15px] text-encre-2">{order.email}</p>
        </div>

        <div
          className="flex flex-col w-1/3"
          data-testid="shipping-method-summary"
        >
          <p className="text-[15px] font-semibold text-encre mb-1">
            Mode de livraison
          </p>
          <p className="text-[15px] text-encre-2">
            {(order.shipping_methods?.[0] as { name?: string })?.name}
            {" · "}
            {order.shipping_methods?.[0]?.total
              ? convertToLocale({
                  amount: order.shipping_methods[0].total,
                  currency_code: order.currency_code,
                  locale: "fr-FR",
                })
              : "Gratuit"}
          </p>
        </div>
      </div>
      <Divider className="mt-8" />
    </div>
  )
}

export default ShippingDetails
