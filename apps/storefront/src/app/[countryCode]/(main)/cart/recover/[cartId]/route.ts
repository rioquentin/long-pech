import { sdk } from "@lib/config"
import { activateCart } from "@lib/util/server-cart"
import { getRequestOrigin } from "@lib/util/site"
import { NextResponse } from "next/server"

const NO_STORE = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
}

/**
 * Link of the abandoned cart reminder (backend `emails/carts.ts`): puts the
 * cart back in this browser, then shows it. A cart paid or gone since simply
 * leads to the cart page.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ countryCode: string; cartId: string }> }
) {
  const { countryCode, cartId } = await params
  const cartPage = `${getRequestOrigin(request)}/${countryCode}/cart`

  try {
    const { cart } = await sdk.store.cart.retrieve(cartId, {
      fields: "id,completed_at",
    })
    if (!cart.completed_at) {
      await activateCart(cartId)
    }
  } catch {
    // Unknown or expired cart: the cart page says what is in this browser.
  }

  return NextResponse.redirect(cartPage, { status: 303, headers: NO_STORE })
}
