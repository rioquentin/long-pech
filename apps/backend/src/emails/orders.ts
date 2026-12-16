import { DOMAIN_CONTACT } from "../lib/domain"
import type { CartonCount } from "../modules/wine-carrier/rates"
import { html } from "./html"
import {
  button,
  layout,
  lines,
  link,
  paragraph,
  rows,
  section,
  smallPrint,
  textLayout,
  type EmailContent,
  type Row,
} from "./layout"

export type OrderEmailData = {
  display_id: number
  created_at: string
  method: "home" | "pickup"
  customer: {
    first_name: string
    name: string
    email: string
    phone: string | null
  }
  /** Delivery address, one entry per line. Empty for a pickup. */
  address: string[]
  items: {
    title: string
    detail: string | null
    quantity: number
    unit_price: number
    total: number
  }[]
  bottles: number
  cartons: CartonCount[]
  discount_total: number
  shipping_total: number
  tax_total: number
  total: number
  currency_code: string
}

const moneyOf = (order: OrderEmailData) => {
  const format = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: order.currency_code,
  })
  return (amount: number) => format.format(amount)
}

const dateOf = (order: OrderEmailData) =>
  new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeZone: "Europe/Paris",
  }).format(new Date(order.created_at))

const bottlesLabel = (count: number) =>
  `${count} bouteille${count > 1 ? "s" : ""}`

const cartonsLabel = (cartons: CartonCount[]) =>
  cartons
    .map(
      ({ bottles, count }) =>
        `${count} carton${count > 1 ? "s" : ""} de ${bottles}`,
    )
    .join(" + ")

const orderRows = (order: OrderEmailData): Row[] => {
  const money = moneyOf(order)
  return [
    ...order.items.map((item) => ({
      label: item.title,
      detail: [item.detail, `${item.quantity} × ${money(item.unit_price)}`]
        .filter(Boolean)
        .join(" · "),
      value: money(item.total),
    })),
    ...(order.discount_total > 0
      ? [{ label: "Remise", value: `− ${money(order.discount_total)}` }]
      : []),
    {
      label:
        order.method === "pickup"
          ? "Retrait au domaine"
          : "Livraison à domicile",
      value: order.shipping_total > 0 ? money(order.shipping_total) : "Gratuit",
    },
    {
      label: "Total TTC",
      detail: `dont TVA ${money(order.tax_total)}`,
      value: money(order.total),
      strong: true,
    },
  ]
}

const rowsText = (items: Row[]) =>
  items
    .map(
      ({ label, detail, value }) =>
        `${label}${detail ? ` (${detail})` : ""} : ${value}`,
    )
    .join("\n")

const greeting = (order: OrderEmailData) =>
  order.customer.first_name
    ? `Bonjour ${order.customer.first_name},`
    : "Bonjour,"

const domainAddress = [
  DOMAIN_CONTACT.name,
  DOMAIN_CONTACT.street,
  `${DOMAIN_CONTACT.postalCode} ${DOMAIN_CONTACT.city}`,
]

/** To the customer, as soon as the order is placed. */
export const orderConfirmationEmail = (
  order: OrderEmailData,
  { storefrontUrl }: { storefrontUrl: string },
): EmailContent => {
  const pickup = order.method === "pickup"
  const intro = `Nous avons bien reçu votre commande n° ${order.display_id} du ${dateOf(order)}.`
  const next = pickup
    ? "Nous la préparons et nous vous écrivons dès qu'elle est prête. Attendez ce message avant de venir la chercher."
    : "Nous la préparons et nous vous écrivons quand elle part du domaine."
  const termsUrl = `${storefrontUrl}/fr/cgv`
  const formUrl = `${termsUrl}#formulaire`
  const withdrawal = `Vous disposez de 14 jours à compter de la réception des vins pour vous rétracter, sans avoir à vous justifier. Il suffit de nous l'écrire à ${DOMAIN_CONTACT.email}.`
  const place = pickup ? domainAddress : order.address
  const placeTitle = pickup ? "Où la retirer" : "Adresse de livraison"
  const items = orderRows(order)

  return {
    subject: `Votre commande n° ${order.display_id} au Domaine de Long-Pech`,
    html: layout({
      title: "Merci pour votre commande.",
      preview: next,
      toCustomer: true,
      content: [
        paragraph(greeting(order)),
        paragraph(`${intro} ${next}`),
        section(`Commande n° ${order.display_id}`, rows(items)),
        section(placeTitle, lines(place)),
        section("Votre droit de rétractation", [
          smallPrint(withdrawal),
          smallPrint(
            html`${link(formUrl, "Formulaire de rétractation")} ·
            ${link(termsUrl, "Conditions générales de vente")}`,
          ),
        ]),
      ],
    }),
    text: textLayout(
      [
        greeting(order),
        `${intro} ${next}`,
        rowsText(items),
        `${placeTitle} :\n${place.join("\n")}`,
        `${withdrawal}\nFormulaire : ${formUrl}\nConditions générales de vente : ${termsUrl}`,
      ],
      true,
    ),
  }
}

/** To the domain, as soon as the order is placed. */
export const newOrderEmail = (
  order: OrderEmailData,
  { adminUrl }: { adminUrl: string },
): EmailContent => {
  const { customer } = order
  const pickup = order.method === "pickup"
  const method = pickup ? "Retrait au domaine" : "Livraison à domicile"
  const url = `${adminUrl}/preparation`
  const packing = pickup
    ? bottlesLabel(order.bottles)
    : `${bottlesLabel(order.bottles)}, soit ${cartonsLabel(order.cartons)}`
  const items = orderRows(order)
  const contact = [customer.name, customer.phone, customer.email].filter(
    (value): value is string => Boolean(value),
  )

  return {
    subject: `Commande n° ${order.display_id} : ${bottlesLabel(order.bottles)}, ${method.toLowerCase()}`,
    html: layout({
      title: `Nouvelle commande n° ${order.display_id}`,
      preview: `${customer.name}, ${packing}`,
      toCustomer: false,
      content: [
        paragraph(`${method}. À préparer : ${packing}.`),
        button(url, "Ouvrir la page « À préparer »"),
        section("Les vins", rows(items)),
        section("Le client", lines(contact)),
        ...(order.address.length
          ? [section("Adresse de livraison", lines(order.address))]
          : []),
      ],
    }),
    text: textLayout(
      [
        `Nouvelle commande n° ${order.display_id}`,
        `${method}. À préparer : ${packing}.`,
        rowsText(items),
        `Le client :\n${contact.join("\n")}`,
        ...(order.address.length
          ? [`Adresse de livraison :\n${order.address.join("\n")}`]
          : []),
        `Page « À préparer » : ${url}`,
      ],
      false,
    ),
  }
}

/** To the customer, when the domain hands the order to the carrier. */
export const orderShippedEmail = (
  order: OrderEmailData,
  trackingNumber: string | null,
): EmailContent => {
  const intro = `Votre commande n° ${order.display_id} (${bottlesLabel(order.bottles)}) vient de partir du domaine.`
  const reception =
    "Vérifiez l'état du colis devant le livreur. En cas de casse ou de bouteille manquante, notez des réserves précises sur le bon de livraison et prévenez-nous au plus vite, avec des photos."

  return {
    subject: `Votre commande n° ${order.display_id} est partie`,
    html: layout({
      title: "Vos vins sont en route.",
      preview: intro,
      toCustomer: true,
      content: [
        paragraph(greeting(order)),
        paragraph(intro),
        ...(trackingNumber
          ? [section("Numéro de suivi", lines([trackingNumber]))]
          : []),
        section("Adresse de livraison", lines(order.address)),
        section("À la réception", smallPrint(reception)),
      ],
    }),
    text: textLayout(
      [
        greeting(order),
        intro,
        ...(trackingNumber ? [`Numéro de suivi : ${trackingNumber}`] : []),
        `Adresse de livraison :\n${order.address.join("\n")}`,
        `À la réception :\n${reception}`,
      ],
      true,
    ),
  }
}

/** To the customer, when a pickup order is packed and waits at the domain. */
export const orderReadyForPickupEmail = (
  order: OrderEmailData,
): EmailContent => {
  const intro = `Votre commande n° ${order.display_id} (${bottlesLabel(order.bottles)}) est prête. Elle vous attend au domaine.`
  const call = `Appelez-nous avant de venir, pour être sûr de trouver quelqu'un : ${DOMAIN_CONTACT.phones.join(" ou ")}.`

  return {
    subject: `Votre commande n° ${order.display_id} est prête`,
    html: layout({
      title: "Votre commande vous attend.",
      preview: intro,
      toCustomer: true,
      content: [
        paragraph(greeting(order)),
        paragraph(intro),
        section("Où la retirer", [lines(domainAddress), paragraph(call)]),
      ],
    }),
    text: textLayout(
      [
        greeting(order),
        intro,
        `Où la retirer :\n${domainAddress.join("\n")}`,
        call,
      ],
      true,
    ),
  }
}

/** To the customer, when the domain cancels the order. */
export const orderCanceledEmail = (order: OrderEmailData): EmailContent => {
  const intro = `Votre commande n° ${order.display_id} (${bottlesLabel(order.bottles)}) est annulée.`
  const money =
    "Si vous l'aviez payée, le paiement est annulé ou remboursé sur la carte utilisée. Selon votre banque, le remboursement peut mettre quelques jours à apparaître."
  const question = `Une question ? Répondez à ce message ou appelez-nous : ${DOMAIN_CONTACT.phones.join(" ou ")}.`

  return {
    subject: `Votre commande n° ${order.display_id} est annulée`,
    html: layout({
      title: "Votre commande est annulée.",
      preview: intro,
      toCustomer: true,
      content: [
        paragraph(greeting(order)),
        paragraph(intro),
        paragraph(money),
        smallPrint(question),
      ],
    }),
    text: textLayout([greeting(order), intro, money, question], true),
  }
}

/**
 * To the address of an order placed without an account, when someone asks to
 * attach it to their account. Nothing happens unless that person accepts.
 */
export const orderTransferEmail = (
  order: Pick<OrderEmailData, "display_id">,
  transferUrl: string,
): EmailContent => {
  const intro = `Quelqu'un a demandé à rattacher votre commande n° ${order.display_id} à un compte client de la boutique. Si c'est vous, confirmez avec le lien ci-dessous.`
  const ignore =
    "Vous n'avez rien demandé ? Ignorez ce message : la commande reste telle quelle."

  return {
    subject: `Rattacher la commande n° ${order.display_id} à votre compte`,
    html: layout({
      title: "Rattacher votre commande.",
      preview: intro,
      toCustomer: true,
      content: [
        paragraph("Bonjour,"),
        paragraph(intro),
        button(transferUrl, "Voir la demande"),
        smallPrint(ignore),
      ],
    }),
    text: textLayout(["Bonjour,", intro, transferUrl, ignore], true),
  }
}
