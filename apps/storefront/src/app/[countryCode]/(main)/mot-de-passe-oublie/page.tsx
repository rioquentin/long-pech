import { Metadata } from "next"

import ForgotPassword from "@modules/account/components/forgot-password"
import PasswordTemplate from "@modules/account/templates/password-template"

export const metadata: Metadata = {
  title: "Mot de passe oublié | Domaine de Long-Pech",
  description: "Recevez un lien pour choisir un nouveau mot de passe.",
  robots: { index: false },
}

export default function ForgotPasswordPage() {
  return (
    <PasswordTemplate title="Mot de passe oublié ?">
      <ForgotPassword />
    </PasswordTemplate>
  )
}
