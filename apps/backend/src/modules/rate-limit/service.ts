import { createHash } from "node:crypto"

import type { Logger } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { Redis } from "ioredis"

export type RateLimitOptions = { redisUrl: string }

export type RateLimitRule = {
  /** What is counted, e.g. "login". */
  name: string
  /** Who is counted: an address, an e-mail, or both. */
  subject: string
  /** Requests allowed per window. */
  max: number
  windowSeconds: number
}

/**
 * Counts requests in Redis, per fixed window, so every backend instance shares
 * the same counts. Holds no data of its own.
 */
class RateLimitModuleService {
  private readonly redis: Redis
  private readonly logger: Logger

  constructor({ logger }: { logger: Logger }, options?: RateLimitOptions) {
    if (!options?.redisUrl) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        'Rate limit module: option "redisUrl" is missing.',
      )
    }
    this.logger = logger
    this.redis = new Redis(options.redisUrl, {
      keyPrefix: "rate-limit:",
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      commandTimeout: 1000,
    })
    this.redis.on("error", (error: Error) =>
      logger.warn(`Rate limit: Redis error, ${error.message}`),
    )
  }

  __hooks = {
    onApplicationShutdown: async () => {
      this.redis.disconnect()
    },
  }

  /**
   * Counts one request. Returns 0 when it is allowed, else the seconds to wait.
   * If Redis does not answer, the request is allowed: better an unlimited
   * sign-in than none at all.
   */
  async hit(rule: RateLimitRule): Promise<number> {
    // Hashed: no e-mail or IP address is readable in Redis.
    const subject = createHash("sha256").update(rule.subject).digest("hex")
    const key = `${rule.name}:${subject}`
    try {
      const results = await this.redis
        .multi()
        .incr(key)
        .expire(key, rule.windowSeconds, "NX")
        .ttl(key)
        .exec()
      const count = Number(results?.[0]?.[1] ?? 0)
      const ttl = Number(results?.[2]?.[1] ?? 0)
      return count > rule.max ? Math.max(ttl, 1) : 0
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      this.logger.warn(`Rate limit "${rule.name}" skipped: ${message}`)
      return 0
    }
  }
}

export default RateLimitModuleService
