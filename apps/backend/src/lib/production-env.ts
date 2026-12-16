/**
 * What the shop needs to run for real. Checked when the server starts in
 * production (`medusa start`), so a forgotten or default secret stops it
 * instead of selling with it. Not checked by `medusa build`, which runs
 * without secrets.
 */
const REQUIRED = [
  "DATABASE_URL",
  "REDIS_URL",
  "JWT_SECRET",
  "COOKIE_SECRET",
  "STORE_CORS",
  "ADMIN_CORS",
  "AUTH_CORS",
  "STOREFRONT_URL",
  "MEDUSA_BACKEND_URL",
  "STOREFRONT_SECRET",
  "DOMAIN_EMAIL",
  "SMTP_HOST",
  "EMAIL_FROM",
  "STRIPE_API_KEY",
  "STRIPE_WEBHOOK_SECRET",
] as const

/** Secrets that must be long and not the templates' placeholder. */
const SECRETS = ["JWT_SECRET", "COOKIE_SECRET", "STOREFRONT_SECRET"] as const

export function productionEnvProblems(env: NodeJS.ProcessEnv): string[] {
  const problems: string[] = REQUIRED.filter((key) => !env[key]?.trim()).map(
    (key) => `${key} is missing`,
  )
  for (const key of SECRETS) {
    const value = env[key] ?? ""
    if (value && (value === "supersecret" || value.length < 32)) {
      problems.push(`${key} must be a random string of 32 characters or more`)
    }
  }
  for (const key of ["STOREFRONT_URL", "MEDUSA_BACKEND_URL"] as const) {
    if (env[key] && !env[key]?.startsWith("https://")) {
      problems.push(`${key} must start with https://`)
    }
  }
  if (env.STRIPE_API_KEY?.startsWith("sk_test_")) {
    problems.push(
      "STRIPE_API_KEY is a test key (sk_test_…): no real payment would be taken",
    )
  }
  return problems
}
