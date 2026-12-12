"use server"

import { getVisitorSdk } from "./visitor-sdk"

/** Visit formulas, as the backend's visit module names them. */
export type VisitFormula = "tasting" | "pass_vigneron" | "group"

export type VisitRequestInput = {
  formula: VisitFormula
  name: string
  email: string
  phone: string
  preferred_date: string
  party_size: number
  message: string
  /** Honeypot, left empty by people. */
  website: string
}

export type VisitRequestResult = { ok: true } | { ok: false; error: string }

/** Sends a visit request to the domain (POST /store/visit-requests). */
export async function sendVisitRequest(
  input: VisitRequestInput
): Promise<VisitRequestResult> {
  try {
    const sdk = await getVisitorSdk()
    await sdk.client.fetch("/store/visit-requests", {
      method: "POST",
      body: input,
    })
    return { ok: true }
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    return {
      ok: false,
      // The backend's French validation messages, without the technical prefix.
      error:
        message.replace(/^Invalid request: /, "").split("; ")[0] ||
        "La demande n'a pas pu être envoyée. Réessayez, ou appelez le domaine.",
    }
  }
}
