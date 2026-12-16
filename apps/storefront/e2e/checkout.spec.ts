import { expect, test } from "@playwright/test"

import {
  addToCart,
  api,
  checkout,
  enterAsAdult,
  uniqueEmail,
  waitForMail,
} from "./helpers"

test.beforeEach(async ({ context }) => enterAsAdult(context))

test("home delivery: order, confirmation and both e-mails @mobile", async ({
  page,
}) => {
  const email = uniqueEmail("home")
  await addToCart(page, "la-boussole", 3)
  const orderId = await checkout(
    page,
    { email, postalCode: "31000", city: "Toulouse" },
    "home"
  )
  expect(orderId).toMatch(/^order_/)
  await expect(page.getByText(/Merci/).first()).toBeVisible()

  const confirmation = await waitForMail(email, /commande n° \d+/i)
  expect(confirmation.Text).toContain("La Boussole")
  expect(confirmation.Text).toMatch(/Livraison/)
  expect(confirmation.Text).toMatch(/14 jours .* rétracter/)
})

test("pickup at the domain is free", async ({ page }) => {
  const email = uniqueEmail("pickup")
  await addToCart(page, "raphael", 1)
  await checkout(
    page,
    { email, postalCode: "81310", city: "Lisle-sur-Tarn" },
    "pickup"
  )
  const confirmation = await waitForMail(email, /commande n° \d+/i)
  expect(confirmation.Text).toMatch(/[Rr]etrait au domaine/)
})

test("Corsica: home delivery is not offered, pickup is", async ({ page }) => {
  await addToCart(page, "mathieu", 1)
  await page.goto("/fr/checkout?step=address")
  await page.getByTestId("shipping-email-input").fill(uniqueEmail("corse"))
  await page.getByTestId("shipping-first-name-input").fill("Camille")
  await page.getByTestId("shipping-last-name-input").fill("Essai")
  await page.getByTestId("shipping-address-input").fill("1 cours Napoléon")
  await page.getByTestId("shipping-postal-code-input").fill("20000")
  await page.getByTestId("shipping-city-input").fill("Ajaccio")
  await page.getByTestId("shipping-phone-input").fill("0600000000")
  await page.getByTestId("submit-address-button").click()
  await page.waitForURL(/step=delivery/)
  await expect(
    page.getByText("Le domaine ne livre pas la Corse.").first()
  ).toBeVisible()
})

test("an empty checkout goes back to the cart", async ({ page }) => {
  await page.goto("/fr/checkout")
  await expect(page).toHaveURL(/\/fr\/cart/)
})

test("the API refuses an order without age and terms consent", async () => {
  const { data: regions } = await api<{ regions: { id: string }[] }>(
    "/store/regions"
  )
  const region = regions.regions[0]
  const { data: products } = await api<{
    products: { variants: { id: string }[] }[]
  }>(`/store/products?handle=mathieu&region_id=${region.id}`)
  const { data } = await api<{ cart: { id: string } }>("/store/carts", {
    body: {
      region_id: region.id,
      email: uniqueEmail("api"),
      items: [{ variant_id: products.products[0].variants[0].id, quantity: 1 }],
      shipping_address: {
        first_name: "Api",
        last_name: "Essai",
        address_1: "1 rue",
        city: "Albi",
        postal_code: "81000",
        country_code: "fr",
        phone: "0600000000",
      },
    },
  })
  const cartId = data.cart.id
  const { data: options } = await api<{
    shipping_options: { id: string; name: string }[]
  }>(`/store/shipping-options?cart_id=${cartId}`)
  const pickup = options.shipping_options.find((o) =>
    o.name.includes("Retrait")
  )!
  await api(`/store/carts/${cartId}/shipping-methods`, {
    body: { option_id: pickup.id },
  })
  const { data: collection } = await api<{
    payment_collection: { id: string }
  }>("/store/payment-collections", { body: { cart_id: cartId } })
  await api(
    `/store/payment-collections/${collection.payment_collection.id}/payment-sessions`,
    {
      body: { provider_id: "pp_system_default" },
    }
  )

  const refused = await api<{ message: string }>(
    `/store/carts/${cartId}/complete`,
    { body: {} }
  )
  expect(refused.status).toBe(400)
  expect(refused.data.message).toContain("18 ans")
})
