import { html } from "./html"
import {
  button,
  layout,
  lines,
  paragraph,
  section,
  textLayout,
  type EmailContent,
} from "./layout"

export type VisitEmailData = {
  formula: string
  when: string
  party_size: number
  name: string
  email: string
  phone: string | null
  message: string | null
}

/** To the domain, when a visitor asks for a visit. */
export const visitRequestEmail = (
  visit: VisitEmailData,
  { adminUrl }: { adminUrl: string },
): EmailContent => {
  const url = `${adminUrl}/visites`
  const people = `${visit.party_size} personne${visit.party_size > 1 ? "s" : ""}`
  const wish = `${visit.formula}, ${people}, ${visit.when}.`
  const contact = [visit.name, visit.phone, visit.email].filter(
    (value): value is string => Boolean(value),
  )
  const messageLines = visit.message?.split(/\r?\n/) ?? []

  return {
    subject: `Demande de visite : ${visit.formula}`,
    html: layout({
      title: "Nouvelle demande de visite",
      preview: `${visit.name}, ${wish}`,
      toCustomer: false,
      content: [
        paragraph(wish),
        button(url, "Ouvrir les demandes de visite"),
        section("Le visiteur", lines(contact)),
        ...(messageLines.length
          ? [section("Son message", lines(messageLines))]
          : []),
        paragraph(
          html`Pour répondre à ${visit.name}, répondez simplement à cet e-mail.`,
        ),
      ],
    }),
    text: textLayout(
      [
        "Nouvelle demande de visite",
        wish,
        `Le visiteur :\n${contact.join("\n")}`,
        ...(visit.message ? [`Son message :\n${visit.message}`] : []),
        `Demandes de visite : ${url}`,
        `Pour répondre à ${visit.name}, répondez simplement à cet e-mail.`,
      ],
      false,
    ),
  }
}
