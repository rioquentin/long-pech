type MedusaError = {
  response?: {
    data: { message?: string; code?: string } | string
    status: number
    headers: unknown
  }
  request?: unknown
  message?: string
  config?: { url: string; baseURL: string }
}

/** Medusa's messages a customer can meet, in French. */
const FRENCH_MESSAGES: [RegExp, string][] = [
  [
    /required inventory/i,
    "Il n'en reste pas assez en stock pour cette quantité. Essayez avec moins de bouteilles.",
  ],
]

export default function medusaError(error: unknown): never {
  const err = error as MedusaError
  const raw =
    typeof err.response?.data === "object"
      ? err.response.data.message
      : err.response?.data ?? err.message
  const french = FRENCH_MESSAGES.find(([pattern]) => pattern.test(raw ?? ""))
  if (french) {
    throw new Error(french[1])
  }
  if (err.response) {
    const u = new URL(err.config?.url ?? "", err.config?.baseURL ?? "")
    console.error("Resource:", u.toString())
    console.error("Response data:", err.response.data)
    console.error("Status code:", err.response.status)
    console.error("Headers:", err.response.headers)

    const data = err.response.data
    const message =
      typeof data === "object" && data !== null
        ? data.message || String(data)
        : data

    throw new Error(message.charAt(0).toUpperCase() + message.slice(1) + ".")
  } else if (err.request) {
    throw new Error("No response received: " + String(err.request))
  } else {
    throw new Error("Error setting up the request: " + err.message)
  }
}
