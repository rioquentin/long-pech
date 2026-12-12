import { DOMAIN_CONTACT } from "../lib/domain"
import { html, type SafeHtml } from "./html"

/** An e-mail ready to send: `content` of a Medusa notification. */
export type EmailContent = {
  subject: string
  html: string
  text: string
}

/** The site's colours (storefront `src/styles/globals.css`). */
const COLORS = {
  calcaire: "#f3eee3",
  craie: "#fbf8f1",
  encre: "#1d2a3a",
  encre2: "#4a5566",
  brique: "#a3432c",
  pierre: "#d8cfbd",
}
// Mail clients do not load web fonts: the closest ones everybody has.
const SERIF = "Georgia, 'Times New Roman', serif"
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif"

const HEALTH_WARNING =
  "L'abus d'alcool est dangereux pour la santé, à consommer avec modération."

export const paragraph = (content: SafeHtml | string) =>
  html`<p
    style="margin:0 0 16px;font-family:${SANS};font-size:15px;line-height:1.6;color:${COLORS.encre};"
  >
    ${content}
  </p>`

export const smallPrint = (content: SafeHtml | string) =>
  html`<p
    style="margin:0 0 12px;font-family:${SANS};font-size:13px;line-height:1.6;color:${COLORS.encre2};"
  >
    ${content}
  </p>`

export const link = (href: string, label: string) =>
  html`<a href="${href}" style="color:${COLORS.brique};">${label}</a>`

export const button = (href: string, label: string) =>
  html`<p style="margin:8px 0 28px;">
    <a
      href="${href}"
      style="display:inline-block;background:${COLORS.encre};color:${COLORS.craie};font-family:${SANS};font-size:15px;font-weight:bold;text-decoration:none;padding:14px 24px;"
      >${label}</a
    >
  </p>`

/** A titled block, separated from the previous one by a rule. */
export const section = (title: string, content: SafeHtml | SafeHtml[]) =>
  html`<div
    style="border-top:1px solid ${COLORS.pierre};margin-top:12px;padding-top:22px;padding-bottom:8px;"
  >
    <h2
      style="margin:0 0 12px;font-family:${SERIF};font-size:19px;font-weight:normal;color:${COLORS.encre};"
    >
      ${title}
    </h2>
    ${content}
  </div>`

/** Lines of an address or of contact details. */
export const lines = (values: (string | SafeHtml)[]) =>
  html`<p
    style="margin:0 0 16px;font-family:${SANS};font-size:15px;line-height:1.6;color:${COLORS.encre};"
  >
    ${values.map((value, i) =>
      i === 0 ? html`${value}` : html`<br />${value}`,
    )}
  </p>`

export type Row = {
  label: string
  detail?: string
  value: string
  strong?: boolean
}

/** Rows with a label on the left and an amount on the right. */
export const rows = (items: Row[]) =>
  html`<table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="border-collapse:collapse;margin:0 0 16px;"
  >
    ${items.map(({ label, detail, value, strong }) => {
      const border = strong ? `border-top:1px solid ${COLORS.encre};` : ""
      const size = strong ? "17px" : "15px"
      const weight = strong ? "bold" : "normal"
      return html`<tr>
        <td
          style="${border}padding:8px 16px 8px 0;font-family:${SANS};font-size:${size};font-weight:${weight};line-height:1.45;color:${COLORS.encre};vertical-align:top;"
        >
          ${label}${
            detail
              ? html`<br /><span
                    style="font-size:13px;font-weight:normal;color:${COLORS.encre2};"
                    >${detail}</span
                  >`
              : null
          }
        </td>
        <td
          align="right"
          style="${border}padding:8px 0;font-family:${SANS};font-size:${size};font-weight:${weight};line-height:1.45;color:${COLORS.encre};vertical-align:top;white-space:nowrap;"
        >
          ${value}
        </td>
      </tr>`
    })}
  </table>`

/**
 * The page around every e-mail: the domain's name on top, the title, the
 * content, then the contact details. `preview` is the line inboxes show next
 * to the subject. Customers' e-mails carry the health warning.
 */
export const layout = ({
  title,
  preview,
  content,
  toCustomer,
}: {
  title: string
  preview: string
  content: SafeHtml[]
  toCustomer: boolean
}): string => {
  const { name, street, postalCode, city, phones, email } = DOMAIN_CONTACT
  const footer = toCustomer
    ? html`<p style="margin:0 0 10px;">
          ${name}<br />${street}, ${postalCode} ${city}<br />${phones.join(" · ")}<br />${link(`mailto:${email}`, email)}
        </p>
        <p
          style="margin:0;font-family:${SERIF};font-style:italic;font-size:14px;"
        >
          ${HEALTH_WARNING}
        </p>`
    : html`<p style="margin:0;">
        Message automatique de la boutique en ligne.
      </p>`

  return html`<!doctype html>
    <html lang="fr">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <title>${title}</title>
      </head>
      <body style="margin:0;padding:0;background:${COLORS.calcaire};">
        <div style="display:none;max-height:0;overflow:hidden;">${preview}</div>
        <table
          role="presentation"
          width="100%"
          cellpadding="0"
          cellspacing="0"
          style="background:${COLORS.calcaire};"
        >
          <tr>
            <td align="center" style="padding:28px 12px;">
              <table
                role="presentation"
                width="100%"
                cellpadding="0"
                cellspacing="0"
                style="max-width:600px;background:${COLORS.craie};"
              >
                <tr>
                  <td
                    style="padding:26px 28px 0;font-family:${SERIF};font-size:17px;color:${COLORS.encre};"
                  >
                    ${name}
                  </td>
                </tr>
                <tr>
                  <td style="padding:30px 28px 24px;">
                    <h1
                      style="margin:0 0 18px;font-family:${SERIF};font-size:30px;line-height:1.2;font-weight:normal;color:${COLORS.encre};"
                    >
                      ${title}
                    </h1>
                    ${content}
                  </td>
                </tr>
                <tr>
                  <td
                    style="padding:22px 28px 26px;border-top:1px solid ${COLORS.pierre};font-family:${SANS};font-size:13px;line-height:1.6;color:${COLORS.encre2};"
                  >
                    ${footer}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>`.value
}

/** Plain text version: blocks separated by a blank line. */
export const textLayout = (blocks: string[], toCustomer: boolean): string => {
  const { name, street, postalCode, city, phones, email } = DOMAIN_CONTACT
  const footer = toCustomer
    ? [
        `${name}\n${street}, ${postalCode} ${city}\n${phones.join(" · ")}\n${email}`,
        HEALTH_WARNING,
      ]
    : ["Message automatique de la boutique en ligne."]
  return [...blocks, "--", ...footer].join("\n\n")
}
