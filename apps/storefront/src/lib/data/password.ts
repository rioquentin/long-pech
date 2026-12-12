"use server"

import { sdk } from "@lib/config"
import { FetchError } from "@medusajs/js-sdk"
import { revalidateTag } from "next/cache"

import { getCacheTag, removeAuthToken } from "./cookies"
import { getVisitorSdk } from "./visitor-sdk"

export type ForgotPasswordState =
  | { state: "sent"; email: string }
  | { state: "error"; error: string }
  | null

/**
 * Asks for a reset link. The answer is the same whether or not the address
 * has an account, so the form does not tell who is a customer.
 */
export async function requestPasswordReset(
  _currentState: ForgotPasswordState,
  formData: FormData
): Promise<ForgotPasswordState> {
  const email = String(formData.get("email") ?? "").trim()
  if (!email) {
    return { state: "error", error: "Saisissez votre adresse e-mail." }
  }
  try {
    const visitorSdk = await getVisitorSdk()
    await visitorSdk.auth.resetPassword("customer", "emailpass", {
      identifier: email,
      metadata: {},
    })
    return { state: "sent", email }
  } catch (error) {
    return {
      state: "error",
      error:
        error instanceof FetchError && error.status === 429
          ? error.message
          : "Une erreur est survenue. Réessayez.",
    }
  }
}

export type ResetPasswordState =
  | { state: "success" }
  | { state: "expired" }
  | { state: "error"; error: string }
  | null

/** Sets the new password with the token of the e-mailed link. */
export async function resetPassword(
  _currentState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const token = String(formData.get("token") ?? "")
  const password = String(formData.get("password") ?? "")
  // Checked before the call: the token only works once.
  if (!password) {
    return { state: "error", error: "Saisissez un nouveau mot de passe." }
  }
  if (password !== formData.get("confirm_password")) {
    return {
      state: "error",
      error: "Les deux mots de passe ne sont pas identiques.",
    }
  }

  try {
    await sdk.auth.updateProvider("customer", "emailpass", { password }, token)
  } catch (error) {
    return error instanceof FetchError && error.status === 401
      ? { state: "expired" }
      : { state: "error", error: "Une erreur est survenue. Réessayez." }
  }

  // Sign out of this browser. Medusa keeps sessions opened elsewhere until
  // their token expires.
  await removeAuthToken()
  revalidateTag(await getCacheTag("customers"), { expire: 0 })
  return { state: "success" }
}
