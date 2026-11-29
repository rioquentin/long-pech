import { Metadata } from "next"
import { Suspense } from "react"

import VerifyAccount from "@modules/account/components/verify-account"

export const metadata: Metadata = {
  title: "Confirmation de l'adresse e-mail | Domaine de Long-Pech",
  description:
    "Confirmez votre adresse e-mail pour terminer votre inscription.",
}

export default function VerifyAccountPage() {
  return (
    <div className="content-container bg-craie bg-grain py-20 font-text text-encre">
      <Suspense
        fallback={
          <p className="text-[15px] text-encre-2">
            Vérification de votre adresse e-mail…
          </p>
        }
      >
        <VerifyAccount />
      </Suspense>
    </div>
  )
}
