import "server-only"

import { headers } from "next/headers"
import Medusa from "@medusajs/js-sdk"

import { SDK_CONFIG } from "@lib/config"

/**
 * SDK for the requests the backend limits per visitor (sign-in, forgotten
 * password, visit requests). They all leave from this server, so the visitor's
 * address goes along, with the secret that makes the backend believe it. Only
 * in server actions: reading the headers makes a page dynamic.
 */
export async function getVisitorSdk() {
  // The last address is the one our own proxy saw; earlier ones can be forged.
  const ip = (await headers()).get("x-forwarded-for")?.split(",").pop()?.trim()
  const secret = process.env.STOREFRONT_SECRET

  return new Medusa({
    ...SDK_CONFIG,
    // Debug logs would print the secret.
    debug: false,
    globalHeaders:
      ip && secret
        ? { "x-storefront-client-ip": ip, "x-storefront-secret": secret }
        : {},
  })
}
