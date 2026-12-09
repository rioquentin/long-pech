import { getPaymentInfo, isStripeLike } from "@lib/constants"
import Divider from "@modules/common/components/divider"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0].payments?.[0]

  return (
    <div>
      <h2 className="flex flex-row font-display text-[2.2rem] leading-tight my-6">
        Paiement
      </h2>
      <div>
        {payment && (
          <div className="flex items-start gap-x-1 w-full">
            <div className="flex flex-col w-1/3">
              <p className="text-[15px] font-semibold text-encre mb-1">
                Moyen de paiement
              </p>
              <p
                className="text-[15px] text-encre-2"
                data-testid="payment-method"
              >
                {getPaymentInfo(payment.provider_id)?.title ||
                  payment.provider_id}
              </p>
            </div>
            <div className="flex flex-col w-2/3">
              <p className="text-[15px] font-semibold text-encre mb-1">
                Détails du paiement
              </p>
              <div className="flex gap-2 text-[15px] text-encre-2 items-center">
                <p data-testid="payment-amount">
                  {isStripeLike(payment.provider_id) && payment.data?.card_last4
                    ? `Carte se terminant par ${payment.data.card_last4}`
                    : `${convertToLocale({
                        amount: payment.amount,
                        currency_code: order.currency_code,
                        locale: "fr-FR",
                      })}, le ${new Date(
                        payment.created_at ?? ""
                      ).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}`}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <Divider className="mt-8" />
    </div>
  )
}

export default PaymentDetails
