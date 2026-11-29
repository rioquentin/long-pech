"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import Button from "@modules/common/components/site-button"
import { confirmEmailVerification } from "@lib/data/customer"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type VerificationState = "verifying" | "success" | "error"

const VerifyAccount = () => {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [state, setState] = useState<VerificationState>("verifying")
  // Guard against the effect running twice in React Strict Mode, which would
  // consume the single-use token before the customer sees the result.
  const confirmed = useRef(false)

  useEffect(() => {
    if (confirmed.current) {
      return
    }
    confirmed.current = true

    if (!token) {
      setState("error")
      return
    }

    confirmEmailVerification(token).then(({ success }) =>
      setState(success ? "success" : "error")
    )
  }, [token])

  return (
    <div
      className="flex w-full max-w-md flex-col items-start gap-y-5 font-text"
      data-testid="verify-account-page"
    >
      <h1 className="font-display text-[2.2rem] leading-tight">
        Confirmation de l&apos;adresse e-mail
      </h1>

      {state === "verifying" && (
        <p className="text-[15px] text-encre">
          Vérification de votre adresse e-mail…
        </p>
      )}

      {state === "success" && (
        <>
          <p className="text-[15px] text-encre">
            Votre adresse e-mail est confirmée. Vous pouvez vous connecter.
          </p>
          <LocalizedClientLink href="/account">
            <Button variant="primary">Se connecter</Button>
          </LocalizedClientLink>
        </>
      )}

      {state === "error" && (
        <>
          <p className="text-[15px] text-encre">
            Ce lien de confirmation n&apos;est plus valable. Connectez-vous pour
            en recevoir un nouveau.
          </p>
          <LocalizedClientLink href="/account">
            <Button variant="secondary">Se connecter</Button>
          </LocalizedClientLink>
        </>
      )}
    </div>
  )
}

export default VerifyAccount
