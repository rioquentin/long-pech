import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { clientIp } from "../lib/client-ip"
import { RATE_LIMIT_MODULE } from "../modules/rate-limit"
import type RateLimitModuleService from "../modules/rate-limit/service"
import type { RateLimitRule } from "../modules/rate-limit/service"

const MINUTE = 60
const HOUR = 60 * MINUTE

const waitLabel = (seconds: number) => {
  const minutes = Math.ceil(seconds / MINUTE)
  return minutes > 1 ? `${minutes} minutes` : "une minute"
}

/** Refuses a request (429) when one of its rules is over its limit. */
const limit =
  (what: string, rulesOf: (req: MedusaRequest) => RateLimitRule[]) =>
  async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const limiter = req.scope.resolve<RateLimitModuleService>(RATE_LIMIT_MODULE)
    const waits = await Promise.all(
      rulesOf(req).map((rule) => limiter.hit(rule)),
    )
    const wait = Math.max(...waits)
    if (wait === 0) {
      return next()
    }
    res.setHeader("Retry-After", String(wait))
    res.status(429).json({
      type: "too_many_requests",
      message: `Trop de ${what}. Réessayez dans ${waitLabel(wait)}.`,
    })
  }

const field = (req: MedusaRequest, name: string) => {
  const body = req.body as Record<string, unknown> | undefined
  const value = body?.[name]
  return typeof value === "string" ? value.trim().toLowerCase() : ""
}

/**
 * Sign-in, customers and admins. The count per e-mail also holds the address:
 * somebody else's failed attempts cannot lock a customer out.
 */
export const limitLogin = limit("tentatives de connexion", (req) => {
  const ip = clientIp(req)
  return [
    {
      name: "login-account",
      subject: `${req.params.actor_type}|${field(req, "email")}|${ip}`,
      max: 10,
      windowSeconds: 15 * MINUTE,
    },
    { name: "login-ip", subject: ip, max: 50, windowSeconds: 15 * MINUTE },
  ]
})

/** Forgotten password: each request sends an e-mail. */
export const limitPasswordReset = limit("demandes", (req) => [
  {
    name: "reset-email",
    subject: field(req, "identifier"),
    max: 5,
    windowSeconds: HOUR,
  },
  { name: "reset-ip", subject: clientIp(req), max: 20, windowSeconds: HOUR },
])

/** Visit requests: each one notifies the domain. */
export const limitVisitRequest = limit("demandes", (req) => [
  { name: "visit-ip", subject: clientIp(req), max: 5, windowSeconds: HOUR },
])
