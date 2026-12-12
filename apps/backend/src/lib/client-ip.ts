import { timingSafeEqual } from "node:crypto"
import { isIPv6 } from "node:net"

import type { MedusaRequest } from "@medusajs/framework/http"

const header = (req: MedusaRequest, name: string) => {
  const value = req.headers[name]
  return typeof value === "string" ? value : ""
}

const isStorefront = (req: MedusaRequest) => {
  const expected = Buffer.from(process.env.STOREFRONT_SECRET ?? "")
  const given = Buffer.from(header(req, "x-storefront-secret"))
  return (
    expected.length > 0 &&
    expected.length === given.length &&
    timingSafeEqual(expected, given)
  )
}

/**
 * One household holds a whole IPv6 /64 and can change address at will: count
 * the network, not the address.
 */
const networkOf = (address: string) => {
  const ip = address.replace(/^::ffff:(?=\d+\.)/i, "")
  if (!isIPv6(ip)) {
    return ip
  }
  const [head, tail] = ip.toLowerCase().split("::")
  const left = head ? head.split(":") : []
  const right = tail ? tail.split(":") : []
  const groups =
    tail === undefined
      ? left
      : [
          ...left,
          ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill(
            "0",
          ),
          ...right,
        ]
  return groups
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ""))
    .join(":")
}

/**
 * The visitor's address. Most visitors reach the backend through the
 * storefront's server, which passes their address on and proves itself with
 * STOREFRONT_SECRET; the header is ignored from anyone else.
 */
export const clientIp = (req: MedusaRequest): string =>
  networkOf(
    (isStorefront(req) && header(req, "x-storefront-client-ip")) ||
      req.ip ||
      "unknown",
  )
