import { expect, test } from "@playwright/test"

import { enterAsAdult, uniqueEmail, waitForMail } from "./helpers"

test.beforeEach(async ({ context }) => enterAsAdult(context))

test("sign up, sign out, forgotten password, sign in with the new one", async ({
  page,
}) => {
  const email = uniqueEmail("account")
  const first = "Essai-mot-de-passe-1"
  const second = "Essai-mot-de-passe-2"

  await page.goto("/fr/account")
  const register = page.getByTestId("register-page")
  await register.getByTestId("first-name-input").fill("Camille")
  await register.getByTestId("last-name-input").fill("Essai")
  await register.getByTestId("email-input").fill(email)
  await register.getByTestId("password-input").fill(first)
  await register.getByTestId("register-button").click()
  await expect(page.getByText(/Bonjour Camille/).first()).toBeVisible()

  await page.getByTestId("logout-button").first().click()
  await expect(page.getByTestId("login-page")).toBeVisible()

  await page.getByTestId("forgot-password-link").click()
  await page.waitForURL(/mot-de-passe-oublie/)
  await page.getByTestId("email-input").fill(email)
  await page.getByTestId("forgot-password-button").click()
  await expect(page.getByTestId("forgot-password-sent")).toBeVisible()

  const mail = await waitForMail(email, /nouveau mot de passe/i)
  const link = mail.Text.match(
    /https?:\/\/\S+nouveau-mot-de-passe\?token=\S+/
  )![0]
  await page.goto(link.replace(/^https?:\/\/[^/]+/, ""))
  await page.getByTestId("password-input").fill(second)
  await page.getByTestId("confirm-password-input").fill(second)
  await page
    .getByRole("button", { name: /Enregistrer|Changer|Valider/ })
    .click()
  await expect(page.getByTestId("reset-password-success")).toBeVisible()

  // The link works once.
  await page.goto(link.replace(/^https?:\/\/[^/]+/, ""))
  await page.getByTestId("password-input").fill(first)
  await page.getByTestId("confirm-password-input").fill(first)
  await page
    .getByRole("button", { name: /Enregistrer|Changer|Valider/ })
    .click()
  await expect(page.getByTestId("reset-password-expired")).toBeVisible()

  await page.goto("/fr/account")
  const login = page.getByTestId("login-page")
  await login.getByTestId("email-input").fill(email)
  await login.getByTestId("password-input").fill(first)
  await login.getByTestId("sign-in-button").click()
  await expect(login.getByTestId("login-error-message")).toBeVisible()
  // The e-mail stays typed after a refused attempt.
  await expect(login.getByTestId("email-input")).toHaveValue(email)
  await login.getByTestId("password-input").fill(second)
  await login.getByTestId("sign-in-button").click()
  await expect(page.getByText(/Bonjour Camille/).first()).toBeVisible()
})
