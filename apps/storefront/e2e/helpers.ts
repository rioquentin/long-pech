import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { expect, type BrowserContext, type Page } from "@playwright/test"

export const STORE_URL = process.env.E2E_STORE_URL ?? "http://localhost:8000"
export const API_URL = process.env.E2E_API_URL ?? "http://localhost:9000"
export const MAILPIT_URL =
  process.env.E2E_MAILPIT_URL ?? "http://localhost:8025"

/** Every test address ends with this: `pnpm test:e2e:clean` deletes them. */
export const TEST_DOMAIN = "long-pech.test"

export const uniqueEmail = (label: string) =>
  `e2e-${label}-${Date.now().toString(36)}${Math.floor(
    Math.random() * 1e4
  )}@${TEST_DOMAIN}`

/** Reads a variable from the environment, or else from a local env file. */
const fromEnvFile = (file: string, key: string) => {
  try {
    const text = readFileSync(resolve(__dirname, file), "utf8")
    return text.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1]?.trim()
  } catch {
    return undefined
  }
}

export const publishableKey = () =>
  process.env.E2E_PUBLISHABLE_KEY ??
  fromEnvFile("../.env.local", "NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY") ??
  ""

export const adminCredentials = () => ({
  email: process.env.E2E_ADMIN_EMAIL ?? "admin@long-pech.test",
  password:
    process.env.E2E_ADMIN_PASSWORD ??
    fromEnvFile("../../backend/.env", "ADMIN_DEV_PASSWORD") ??
    "",
})

/** Skips the age screen, as an adult who already answered it. */
export async function enterAsAdult(context: BrowserContext) {
  await context.addCookies([{ name: "lp_adult", value: "1", url: STORE_URL }])
}

type Json = Record<string, unknown>

/** Calls the backend's API. */
export async function api<T = Json>(
  path: string,
  {
    body,
    method = body ? "POST" : "GET",
    token,
  }: { body?: unknown; method?: string; token?: string } = {}
): Promise<{ status: number; data: T }> {
  const response = await fetch(API_URL + path, {
    method,
    headers: {
      "content-type": "application/json",
      "x-publishable-api-key": publishableKey(),
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return {
    status: response.status,
    data: (await response.json().catch(() => ({}))) as T,
  }
}

export async function adminToken() {
  const { data } = await api<{ token: string }>("/auth/user/emailpass", {
    body: adminCredentials(),
  })
  expect(data.token, "admin sign-in (E2E_ADMIN_PASSWORD)").toBeTruthy()
  return data.token
}

type MailSummary = { ID: string; Subject: string; To: { Address: string }[] }

/**
 * Waits for an e-mail to an address, whose subject matches, in Mailpit.
 * `containing` narrows it to the e-mails that mention a text (the domain
 * receives all the alerts at one address).
 */
export async function waitForMail(
  to: string,
  subject: RegExp,
  containing?: string
) {
  let found: MailSummary | undefined
  await expect
    .poll(
      async () => {
        const response = await fetch(
          `${MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(
            `to:"${to}"` + (containing ? ` "${containing}"` : "")
          )}`
        )
        const { messages } = (await response.json()) as {
          messages: MailSummary[]
        }
        found = messages.find((m) => subject.test(m.Subject))
        return Boolean(found)
      },
      { message: `e-mail "${subject}" to ${to}`, timeout: 60_000 }
    )
    .toBe(true)
  const response = await fetch(`${MAILPIT_URL}/api/v1/message/${found!.ID}`)
  return (await response.json()) as {
    Subject: string
    Text: string
    HTML: string
  }
}

/** Counts the e-mails to an address. */
export async function countMails(to: string) {
  const response = await fetch(
    `${MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`
  )
  return ((await response.json()) as { messages: unknown[] }).messages.length
}

/** Puts bottles of a cuvée in the cart from its page (a carton size). */
export async function addToCart(
  page: Page,
  handle: string,
  bottles: 1 | 3 | 6 | 12
) {
  await page.goto(`/fr/products/${handle}`)
  const form = page.locator("form").filter({ hasText: "Carton" })
  await form
    .locator(`label:has(input[name="quantity"][value="${bottles}"])`)
    .click()
  await form.getByRole("button", { name: /Ajouter au panier/ }).click()
  await page.waitForLoadState("networkidle")
  await expect
    .poll(
      async () => {
        await page.goto("/fr/cart")
        return page.getByText("Votre panier est vide.").count()
      },
      { message: `${handle} added to the cart` }
    )
    .toBe(0)
}

export type Buyer = { email: string; postalCode: string; city: string }

/** Goes through the three checkout steps and places the order. */
export async function checkout(
  page: Page,
  buyer: Buyer,
  method: "home" | "pickup"
) {
  await page.goto("/fr/checkout?step=address")
  await page.getByTestId("shipping-email-input").fill(buyer.email)
  await page.getByTestId("shipping-first-name-input").fill("Camille")
  await page.getByTestId("shipping-last-name-input").fill("Essai")
  await page.getByTestId("shipping-address-input").fill("12 rue des Vignes")
  await page.getByTestId("shipping-postal-code-input").fill(buyer.postalCode)
  await page.getByTestId("shipping-city-input").fill(buyer.city)
  await page.getByTestId("shipping-phone-input").fill("0600000000")
  await page.getByTestId("submit-address-button").click()
  await page.waitForURL(/step=delivery/)

  const option = page
    .getByTestId("delivery-option-radio")
    .filter({ hasText: method === "home" ? "domicile" : "Retrait" })
  await option.click()
  await expect(option.locator("input")).toBeChecked()
  await page.getByTestId("submit-delivery-option-button").click()
  await page.waitForURL(/step=payment/)

  const testPayment = page
    .getByTestId("payment-method-radio")
    .filter({ hasText: "Paiement test" })
  if (await testPayment.count()) {
    await testPayment.click()
  }
  const submit = page.getByTestId("submit-order-button")
  await expect(submit).toBeDisabled()
  await page.getByTestId("age-confirmation-checkbox").check()
  await page.getByTestId("terms-checkbox").check()
  await expect(submit).toBeEnabled()
  await submit.click()
  await page.waitForURL(/\/order\/[^/]+\/confirmed/, { timeout: 60_000 })
  return page.url().match(/\/order\/([^/]+)\/confirmed/)![1]
}
