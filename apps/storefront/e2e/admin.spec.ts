import { expect, test } from "@playwright/test"

import {
  addToCart,
  adminCredentials,
  API_URL,
  checkout,
  enterAsAdult,
  uniqueEmail,
  waitForMail,
} from "./helpers"

test("the domain prepares and ships an order from « À préparer »", async ({
  browser,
}) => {
  // A customer orders...
  const shop = await browser.newContext()
  await enterAsAdult(shop)
  const customer = await shop.newPage()
  const email = uniqueEmail("admin")
  await addToCart(customer, "jean-gabriel-rouge", 3)
  await checkout(customer, { email, postalCode: "69001", city: "Lyon" }, "home")
  await shop.close()

  // ...the domain ships it.
  const admin = await browser.newPage()
  await admin.goto(`${API_URL}/app/login`)
  // A new browser is switched to French on its first visit (admin widget
  // `default-language`): wait for the French page before typing.
  const signIn = admin.getByRole("button", { name: "Continuer avec l'email" })
  await signIn.waitFor()
  const { email: adminEmail, password } = adminCredentials()
  await admin.getByPlaceholder("Email").fill(adminEmail)
  await admin.getByPlaceholder("Mot de passe").fill(password)
  await signIn.click()
  await admin.waitForURL((url) => !url.pathname.includes("login"))

  await admin.goto(`${API_URL}/app/preparation`)
  const card = admin
    .locator("div")
    .filter({ hasText: email })
    .filter({
      has: admin.getByRole("button", { name: "Expédiée" }),
    })
    .last()
  await expect(card).toBeVisible()
  await card.getByRole("textbox").fill("6A000000001")
  await card.getByRole("button", { name: "Expédiée" }).click()
  await expect(admin.getByText(/: expédiée\./)).toBeVisible()

  const mail = await waitForMail(email, /est partie/)
  expect(mail.Text).toContain("6A000000001")
})
