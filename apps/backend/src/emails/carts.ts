import { html } from "./html"
import {
  button,
  layout,
  paragraph,
  rows,
  smallPrint,
  textLayout,
  type EmailContent,
} from "./layout"

export type AbandonedCartEmailData = {
  first_name: string | null
  items: { title: string; detail: string | null; quantity: number }[]
  /** Link that puts the cart back in the customer's browser. */
  cart_url: string
}

const bottles = (quantity: number) =>
  `${quantity} bouteille${quantity > 1 ? "s" : ""}`

/**
 * The single reminder of a cart left before payment. No prices: they are
 * shown, up to date, in the cart the link opens.
 */
export const abandonedCartEmail = ({
  first_name,
  items,
  cart_url,
}: AbandonedCartEmailData): EmailContent => {
  const hello = first_name ? `Bonjour ${first_name},` : "Bonjour,"
  const intro =
    "Vous avez commencé une commande sur la boutique du domaine sans aller jusqu'au paiement. Vos vins vous attendent dans votre panier :"
  const help =
    "Une question sur un vin, la livraison ou le paiement ? Répondez simplement à ce message, ou appelez-nous."
  const once =
    "C'est le seul rappel que nous vous enverrons pour ce panier. Il reste disponible une semaine."

  return {
    subject: "Votre panier vous attend",
    html: layout({
      title: "Votre panier vous attend.",
      preview: items.map((item) => item.title).join(", "),
      toCustomer: true,
      content: [
        paragraph(hello),
        paragraph(intro),
        rows(
          items.map((item) => ({
            label: item.title,
            detail: item.detail ?? undefined,
            value: bottles(item.quantity),
          })),
        ),
        button(cart_url, "Retrouver mon panier"),
        paragraph(help),
        smallPrint(html`${once}`),
      ],
    }),
    text: textLayout(
      [
        hello,
        intro,
        items
          .map(
            (item) =>
              `- ${item.title}${item.detail ? ` (${item.detail})` : ""} : ${bottles(item.quantity)}`,
          )
          .join("\n"),
        `Retrouver mon panier : ${cart_url}`,
        help,
        once,
      ],
      true,
    ),
  }
}
