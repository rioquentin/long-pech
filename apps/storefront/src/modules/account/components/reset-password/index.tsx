"use client"

import { useActionState } from "react"

import { resetPassword } from "@lib/data/password"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const linkClass =
  "mt-6 inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"

/** Chooses a new password. `token` comes from the e-mailed link. */
const ResetPassword = ({ token }: { token: string | null }) => {
  const [result, formAction] = useActionState(resetPassword, null)

  if (result?.state === "success") {
    return (
      <div role="status" data-testid="reset-password-success">
        <p className="text-[15px] leading-relaxed">
          Votre mot de passe est changé. Connectez-vous avec le nouveau.
        </p>
        <LocalizedClientLink href="/account" className={linkClass}>
          Se connecter
        </LocalizedClientLink>
      </div>
    )
  }

  if (!token || result?.state === "expired") {
    return (
      <div role="alert" data-testid="reset-password-expired">
        <p className="text-[15px] leading-relaxed">
          Ce lien n&apos;est plus valable : il a déjà servi, ou il date de plus
          de 15 minutes.
        </p>
        <LocalizedClientLink href="/mot-de-passe-oublie" className={linkClass}>
          Recevoir un nouveau lien
        </LocalizedClientLink>
      </div>
    )
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="token" value={token} />
      <div className="flex flex-col gap-y-5">
        <Input
          label="Nouveau mot de passe"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          data-testid="password-input"
        />
        <Input
          label="Confirmer le mot de passe"
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          required
          data-testid="confirm-password-input"
        />
      </div>
      <ErrorMessage
        error={result?.state === "error" ? result.error : null}
        data-testid="reset-password-error"
      />
      <SubmitButton className="mt-8 w-full" data-testid="reset-password-button">
        Changer le mot de passe
      </SubmitButton>
    </form>
  )
}

export default ResetPassword
