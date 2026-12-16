import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import PromoCode from "@modules/cart/components/promo-code"
import CartTotals from "@modules/common/components/cart-totals"

import SummaryDisclosure from "./summary-disclosure"

/**
 * The order beside the steps: the wines, the totals, a promotion code. Folded
 * to its total on phones.
 */
const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const items = [...(cart.items ?? [])].sort((a, b) =>
    (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
  )

  return (
    <aside className="border border-encre/80 bg-craie px-6 py-5 lg:sticky lg:top-8 lg:pb-6 lg:pt-7">
      <SummaryDisclosure
        total={convertToLocale({
          amount: cart.total ?? 0,
          currency_code: cart.currency_code,
          locale: "fr-FR",
        })}
      >
        <ul className="mt-5 divide-y divide-pierre" data-testid="items-table">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-baseline justify-between gap-4 py-3 font-text"
            >
              <span>
                <span className="block text-[15px] font-semibold text-encre">
                  {item.product_title}
                </span>
                <span className="block text-[13px] text-encre-2">
                  {item.variant_title} · × {item.quantity}
                </span>
              </span>
              <span className="tabular-nums text-[15px] text-encre">
                {convertToLocale({
                  amount: item.total ?? 0,
                  currency_code: cart.currency_code,
                  locale: "fr-FR",
                })}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-encre/80 pt-5">
          <CartTotals totals={cart} />
        </div>
        <div className="mt-6 border-t border-pierre pt-5">
          <PromoCode cart={cart} />
        </div>
      </SummaryDisclosure>
    </aside>
  )
}

export default CheckoutSummary
