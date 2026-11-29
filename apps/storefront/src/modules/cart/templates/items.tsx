import type { WineColor } from "@lib/data/cuvees"
import { HttpTypes } from "@medusajs/types"

import WineLine from "../components/wine-line"

/** The wines in the cart, newest first. */
const ItemsTemplate = ({
  cart,
  colors,
}: {
  cart: HttpTypes.StoreCart
  colors: Record<string, WineColor>
}) => {
  const items = [...(cart.items ?? [])].sort((a, b) =>
    (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
  )
  return (
    <ul className="border-t border-encre/80">
      {items.map((item) => (
        <WineLine
          key={item.id}
          item={item}
          currencyCode={cart.currency_code}
          color={item.product_handle ? colors[item.product_handle] : undefined}
        />
      ))}
    </ul>
  )
}

export default ItemsTemplate
