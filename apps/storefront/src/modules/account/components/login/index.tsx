import { login } from "@lib/data/customer"
import { useFormActionState } from "@lib/hooks/use-form-action-state"
import { accountErrorMessage } from "@lib/util/account-errors"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Sign in with e-mail and password. */
const Login = () => {
  const [message, formAction, onSubmit, pending] = useFormActionState(
    login,
    null
  )

  return (
    <section aria-labelledby="login-title" data-testid="login-page">
      <h2 id="login-title" className="font-display text-[2rem] leading-tight">
        Se connecter
      </h2>
      <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-encre-2">
        Retrouvez vos commandes et vos adresses.
      </p>
      {message?.state === "verification_required" && (
        <p
          className="mt-6 border border-pierre bg-calcaire/60 px-5 py-4 text-[14.5px] text-encre"
          data-testid="login-verification-message"
        >
          Un lien de confirmation a été envoyé à{" "}
          <strong>{message.email}</strong>. Confirmez votre adresse, puis
          connectez-vous.
        </p>
      )}
      <form className="mt-8 max-w-md" action={formAction} onSubmit={onSubmit}>
        <div className="flex flex-col gap-y-5">
          <Input
            label="E-mail"
            name="email"
            id="login-email"
            type="email"
            title="Saisissez une adresse e-mail valide."
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label="Mot de passe"
            name="password"
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={
            message?.state === "error"
              ? accountErrorMessage(message.error)
              : null
          }
          data-testid="login-error-message"
        />
        <LocalizedClientLink
          href="/mot-de-passe-oublie"
          className="mt-4 inline-block text-[14px] text-encre-2 underline decoration-pierre underline-offset-4 hover:text-brique"
          data-testid="forgot-password-link"
        >
          Mot de passe oublié ?
        </LocalizedClientLink>
        <SubmitButton
          pending={pending}
          data-testid="sign-in-button"
          className="mt-8 w-full"
        >
          Se connecter
        </SubmitButton>
      </form>
    </section>
  )
}

export default Login
