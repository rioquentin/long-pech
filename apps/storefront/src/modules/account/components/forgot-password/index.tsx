"use client"

import { useActionState } from "react"

import { requestPasswordReset } from "@lib/data/password"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Asks for the account's e-mail, then says to look at the inbox. */
const ForgotPassword = () => {
  const [result, formAction] = useActionState(requestPasswordReset, null)

  return (
    <>
      {result?.state === "sent" ? (
        <div role="status" data-testid="forgot-password-sent">
          <p className="text-[15px] leading-relaxed">
            Si un compte existe avec l&apos;adresse{" "}
            <strong className="break-words">{result.email}</strong>, un lien
            vient d&apos;y être envoyé. Il est valable 15 minutes.
          </p>
          <p className="mt-4 text-[14.5px] leading-relaxed text-encre-2">
            Rien reçu ? Regardez dans les indésirables, puis vérifiez que
            c&apos;est bien l&apos;adresse de votre compte.
          </p>
        </div>
      ) : (
        <>
          <p className="text-[15px] leading-relaxed text-encre-2">
            Indiquez l&apos;adresse e-mail de votre compte. Vous recevrez un
            lien pour choisir un nouveau mot de passe.
          </p>
          <form className="mt-8" action={formAction}>
            <Input
              label="E-mail"
              name="email"
              type="email"
              autoComplete="email"
              required
              data-testid="email-input"
            />
            <ErrorMessage
              error={
                result?.state === "error"
                  ? "Une erreur est survenue. Réessayez."
                  : null
              }
              data-testid="forgot-password-error"
            />
            <SubmitButton
              className="mt-8 w-full"
              data-testid="forgot-password-button"
            >
              Recevoir le lien
            </SubmitButton>
          </form>
        </>
      )}
      <LocalizedClientLink
        href="/account"
        className="mt-8 inline-block text-[14.5px] underline decoration-pierre underline-offset-4 hover:text-brique"
      >
        Revenir à la connexion
      </LocalizedClientLink>
    </>
  )
}

export default ForgotPassword
