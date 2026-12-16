import { expect, test } from "@playwright/test"

import { addToCart } from "./helpers"

test("the shop opens without an age screen and states the ban on minors", async ({
  page,
}) => {
  // The age is confirmed at checkout (and checked by the backend), not at the door.
  await page.goto("/fr")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(page.getByText("Avant d’entrer")).toHaveCount(0)
  await expect(
    page.getByText(/vente d.alcool est interdite aux mineurs/i).first()
  ).toBeVisible()
})

test.describe("catalogue", () => {
  test("the cellar lists every cuvée and filters by colour", async ({
    page,
  }) => {
    await page.goto("/fr/store")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("La cave.")
    const lines = page.locator("main li a[href*='/products/']")
    await expect(lines).toHaveCount(13)
    await page.getByRole("button", { name: /Rosés/ }).click()
    await expect(lines).toHaveCount(1)
    await page.getByRole("button", { name: /Tous/ }).click()
    await expect(lines).toHaveCount(13)
  })

  test("a range page shows only its wines", async ({ page }) => {
    await page.goto("/fr/collections/les-bulles")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Les Bulles."
    )
    await expect(page.locator("main li a[href*='/products/']")).toHaveCount(2)
  })

  test("carton prices apply in the cart @mobile", async ({ page }) => {
    await addToCart(page, "mathieu", 6)
    await page.goto("/fr/cart")
    await expect(page.getByText("6 bouteilles").first()).toBeVisible()
    // 9,50 € a bottle, −10 % from 6 bottles: 8,55 € each.
    await expect(page.getByText(/8,55\s€/).first()).toBeVisible()
  })

  test("unknown pages answer in French with a 404", async ({ page }) => {
    const response = await page.goto("/fr/cette-page-n-existe-pas")
    expect(response?.status()).toBe(404)
    await expect(
      page.getByRole("heading", { name: "Cette page n'existe pas." })
    ).toBeVisible()
  })
})
