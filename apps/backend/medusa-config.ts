import { loadEnv, defineConfig } from "@medusajs/framework/utils"

import { productionEnvProblems } from "./src/lib/production-env"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

// In production, refuse to start with a missing or default secret. A rehearsal
// with Stripe test keys sets ALLOW_TEST_PAYMENT=true.
if (process.env.NODE_ENV === "production" && process.argv.includes("start")) {
  const problems = productionEnvProblems(process.env).filter(
    (problem) =>
      process.env.ALLOW_TEST_PAYMENT !== "true" ||
      !problem.startsWith("STRIPE_API_KEY is a test key"),
  )
  if (problems.length) {
    throw new Error(
      `Cannot start the shop in production:\n- ${problems.join("\n- ")}\nSee docs/MISE_EN_LIGNE.md.`,
    )
  }
}

const redisUrl = process.env.REDIS_URL

// Stripe is registered only when a key is present, so the backend still boots
// on a machine without Stripe credentials.
const stripeProviders = process.env.STRIPE_API_KEY
  ? [
      {
        resolve: "@medusajs/medusa/payment-stripe",
        id: "stripe",
        options: {
          apiKey: process.env.STRIPE_API_KEY,
          webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
          // Card payments are taken when the order is placed (a card
          // authorisation lapses after about 7 days). A refund is made from
          // the order in the admin. STRIPE_AUTOMATIC_CAPTURE=false only
          // authorises them, to capture by hand.
          capture: process.env.STRIPE_AUTOMATIC_CAPTURE !== "false",
        },
      },
    ]
  : []

// E-mails go through SMTP when a server is configured: the Mailpit test inbox
// in development, the sending service in production. Without one, the local
// provider only logs them.
const smtpHost = process.env.SMTP_HOST
const emailProviders = smtpHost
  ? [
      {
        resolve: "./src/modules/smtp-email",
        id: "smtp-email",
        options: {
          channels: ["email"],
          host: smtpHost,
          port: Number(process.env.SMTP_PORT || 587),
          user: process.env.SMTP_USER,
          password: process.env.SMTP_PASSWORD,
          from: process.env.EMAIL_FROM,
        },
      },
    ]
  : []

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  modules: [
    // Uploaded images (bottle photos): kept on the server's disk, under
    // `static/`, and served at the backend's public address.
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/file-local",
            id: "local",
            options: {
              backend_url: `${process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"}/static`,
            },
          },
        ],
      },
    },
    // Wine data: cuvées, grape blends, vintages (see src/modules/wine).
    { resolve: "./src/modules/wine" },
    // Visit requests sent from the storefront (see src/modules/visit).
    { resolve: "./src/modules/visit" },
    // Limits on repeated requests (see src/api/rate-limit.ts).
    { resolve: "./src/modules/rate-limit", options: { redisUrl } },
    // Delivery: the wine carrier (price by number of bottles, see
    // src/modules/wine-carrier) and the manual provider (pickup at the domain).
    {
      resolve: "@medusajs/medusa/fulfillment",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/fulfillment-manual",
            id: "manual",
          },
          {
            resolve: "./src/modules/wine-carrier",
            id: "wine-carrier",
          },
        ],
      },
    },
    // Notifications: the admin feed, and e-mails (see src/modules/smtp-email).
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/notification-local",
            id: "local",
            options: {
              name: "Local Notification Provider",
              channels: smtpHost ? ["feed"] : ["feed", "email"],
            },
          },
          ...emailProviders,
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/event-bus-redis",
      options: { redisUrl },
    },
    {
      resolve: "@medusajs/medusa/workflow-engine-redis",
      options: { redis: { redisUrl } },
    },
    {
      resolve: "@medusajs/medusa/locking",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/locking-redis",
            id: "locking-redis",
            is_default: true,
            options: { redisUrl },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/payment",
      options: { providers: stripeProviders },
    },
  ],
})
