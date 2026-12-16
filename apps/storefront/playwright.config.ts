import { defineConfig, devices } from "@playwright/test"

/**
 * End-to-end tests of the whole shop: storefront, backend, admin and e-mails.
 * The stack must be running (see e2e/README.md). One worker: the tests share
 * one database and the admin acts on the orders they place.
 */
export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 20_000 },
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_STORE_URL ?? "http://localhost:8000",
    locale: "fr-FR",
    reducedMotion: "reduce",
    ignoreHTTPSErrors: process.env.E2E_IGNORE_HTTPS_ERRORS === "true",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      // The phone layout only needs the buying journey.
      grep: /@mobile/,
    },
  ],
})
