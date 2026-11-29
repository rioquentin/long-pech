import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderSummaryProps = {
  order: HttpTypes.StoreOrder
}

const OrderSummary = ({ order }: OrderSummaryProps) => {
  const getAmount = (amount?: number | null) => {
    if (!amount) {
      return
    }

    return convertToLocale({
      amount,
      currency_code: order.currency_code,
      locale: "fr-FR",
    })
  }

  return (
    <div>
      <h2 className="font-display text-[1.15rem]">Récapitulatif</h2>
      <div className="text-[13.5px] text-encre my-2">
        <div className="flex items-center justify-between text-[15px] text-encre mb-2">
          <span>Vins</span>
          <span>
            {getAmount(order.original_item_total ?? order.item_total)}
          </span>
        </div>
        <div className="flex flex-col gap-y-1">
          {order.discount_total > 0 && (
            <div className="flex items-center justify-between">
              <span>Remise</span>
              <span>- {getAmount(order.discount_total)}</span>
            </div>
          )}
          {order.gift_card_total > 0 && (
            <div className="flex items-center justify-between">
              <span>Remise</span>
              <span>- {getAmount(order.gift_card_total)}</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span>Livraison</span>
            <span>{getAmount(order.shipping_total)}</span>
          </div>
        </div>
        <div className="h-px w-full border-b border-pierre border-dashed my-4" />
        <div className="flex items-center justify-between text-[15px] text-encre mb-2">
          <span>Total TTC</span>
          <span>{getAmount(order.total)}</span>
        </div>
        <p className="text-right text-[12.5px] text-encre-2">
          dont TVA {getAmount(order.tax_total) ?? "0,00 €"}
        </p>
      </div>
    </div>
  )
}

export default OrderSummary
