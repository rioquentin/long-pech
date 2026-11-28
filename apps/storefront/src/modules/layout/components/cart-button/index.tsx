import { retrieveCart } from "@lib/data/cart"
import CartDropdown, { type CartTriggerVariant } from "../cart-dropdown"

export default async function CartButton({
  variant,
}: {
  variant?: CartTriggerVariant
}) {
  const cart = await retrieveCart().catch(() => null)

  return <CartDropdown cart={cart} variant={variant} />
}
