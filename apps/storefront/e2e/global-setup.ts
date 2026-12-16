import { execSync } from "node:child_process"
import { resolve } from "node:path"

/**
 * The tests sign in, reset passwords and ask for visits many times from the
 * same address, which the shop limits (src/api/rate-limit.ts in the backend).
 * Locally, the counters are cleared before a run, in the Docker Redis.
 */
export default function globalSetup() {
  if (process.env.E2E_KEEP_RATE_LIMITS === "true") {
    return
  }
  const clear =
    "for _, key in ipairs(redis.call('keys', 'rate-limit:*')) do redis.call('del', key) end"
  try {
    execSync(`docker compose exec -T redis redis-cli eval "${clear}" 0`, {
      cwd: resolve(__dirname, "../../.."),
      stdio: "ignore",
    })
  } catch {
    console.warn(
      "Could not clear the rate limits in Redis: some tests may get 429."
    )
  }
}
