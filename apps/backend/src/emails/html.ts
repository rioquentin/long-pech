/** Markup that is safe to insert as is. */
export class SafeHtml {
  constructor(readonly value: string) {}
}

type HtmlValue = SafeHtml | SafeHtml[] | string | number | null | undefined

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

const render = (value: HtmlValue): string => {
  if (value === null || value === undefined) {
    return ""
  }
  if (Array.isArray(value)) {
    return value.map((part) => part.value).join("")
  }
  return value instanceof SafeHtml ? value.value : escapeHtml(String(value))
}

/**
 * Template tag for the e-mails: every inserted value is escaped, unless it was
 * itself built with `html`. Customers' names and messages go through here.
 */
export const html = (
  strings: TemplateStringsArray,
  ...values: HtmlValue[]
): SafeHtml =>
  new SafeHtml(
    strings.reduce((result, part, i) => result + render(values[i - 1]) + part),
  )
