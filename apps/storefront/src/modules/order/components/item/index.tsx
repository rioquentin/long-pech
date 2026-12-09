import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { Table } from "@modules/common/components/ui"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  currencyCode: string
}

/** A wine of an order: name, vintage · format, quantity × price, total. */
const Item = ({ item, currencyCode }: ItemProps) => {
  const money = (amount: number) =>
    convertToLocale({ amount, currency_code: currencyCode, locale: "fr-FR" })

  return (
    <Table.Row className="w-full font-text" data-testid="product-row">
      <Table.Cell className="py-4 pl-0! text-left">
        <p
          className="text-[15px] font-semibold text-encre"
          data-testid="product-name"
        >
          {item.product_title}
        </p>
        <p className="text-[13px] text-encre-2" data-testid="product-variant">
          {item.variant_title}
        </p>
      </Table.Cell>
      <Table.Cell className="pr-0! text-right">
        <p className="text-[13px] text-encre-2">
          <span data-testid="product-quantity">{item.quantity}</span> ×{" "}
          {money(item.unit_price)}
        </p>
        <p className="tabular-nums text-[15px] text-encre">
          {money(item.total ?? item.unit_price * item.quantity)}
        </p>
      </Table.Cell>
    </Table.Row>
  )
}

export default Item
