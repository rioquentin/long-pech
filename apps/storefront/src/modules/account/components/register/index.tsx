"use client"

import { signup } from "@lib/data/customer"
import { useFormActionState } from "@lib/hooks/use-form-action-state"
import { accountErrorMessage } from "@lib/util/account-errors"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Create a customer account. */
const Register = () => {
  const [message, formAction, values] = useFormActionState(signup, null)

  return (
    <section aria-labelledby="register-title" data-testid="register-page">
      <h2
        id="register-title"
        className="font-display text-[2rem] leading-tight"
      >
        Créer un compte
      </h2>
      <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-encre-2">
        Pour suivre vos commandes et ne plus saisir vos adresses.
      </p>
      {message?.state === "verification_required" && (
        <p
          className="mt-6 border border-pierre bg-calcaire/60 px-5 py-4 text-[14.5px] text-encre"
          data-testid="register-verification-message"
        >
          Un lien de confirmation a été envoyé à{" "}
          <strong>{message.email}</strong>. Confirmez votre adresse, puis
          connectez-vous.
        </p>
      )}
      <form className="mt-8 flex max-w-md flex-col" action={formAction}>
        <div className="flex flex-col gap-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Prénom"
              name="first_name"
              defaultValue={values.first_name}
              id="register-first_name"
              required
              autoComplete="given-name"
              data-testid="first-name-input"
            />
            <Input
              label="Nom"
              name="last_name"
              defaultValue={values.last_name}
              id="register-last_name"
              required
              autoComplete="family-name"
              data-testid="last-name-input"
            />
          </div>
          <Input
            label="E-mail"
            name="email"
            defaultValue={values.email}
            id="register-email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <Input
            label="Téléphone"
            name="phone"
            defaultValue={values.phone}
            id="register-phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <Input
            label="Mot de passe"
            name="password"
            id="register-password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={
            message?.state === "error"
              ? accountErrorMessage(message.error)
              : null
          }
          data-testid="register-error"
        />
        <p className="mt-6 text-[13px] leading-relaxed text-encre-2">
          En créant un compte, vous déclarez avoir 18 ans ou plus et acceptez
          les{" "}
          <LocalizedClientLink
            href="/cgv"
            className="text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
          >
            conditions générales de vente
          </LocalizedClientLink>{" "}
          et la{" "}
          <LocalizedClientLink
            href="/confidentialite"
            className="text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
          >
            politique de confidentialité
          </LocalizedClientLink>
          .
        </p>
        <SubmitButton className="mt-6 w-full" data-testid="register-button">
          Créer mon compte
        </SubmitButton>
      </form>
    </section>
  )
}

export default Register
