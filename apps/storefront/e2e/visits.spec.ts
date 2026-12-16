import { expect, test } from "@playwright/test"

import { enterAsAdult, uniqueEmail, waitForMail } from "./helpers"

test.beforeEach(async ({ context }) => enterAsAdult(context))

test("a visit request reaches the domain", async ({ page }) => {
  const email = uniqueEmail("visit")
  await page.goto("/fr/visites")
  await page
    .getByRole("textbox", { name: "Nom", exact: true })
    .fill("Camille Essai")
  await page.getByRole("textbox", { name: "E-mail" }).fill(email)
  await page.getByLabel("Nombre de personnes").fill("2")
  await page.getByRole("button", { name: "Envoyer la demande" }).click()
  await expect(
    page.getByText("Merci, votre demande est envoyée.")
  ).toBeVisible()

  const domainEmail = process.env.E2E_DOMAIN_EMAIL ?? "longpech81@gmail.com"
  const alert = await waitForMail(domainEmail, /[Dd]emande de visite/, email)
  expect(alert.Text).toContain(email)
})
