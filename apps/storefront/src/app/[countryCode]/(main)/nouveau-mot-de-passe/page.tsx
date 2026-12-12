import { Metadata } from "next"

import ResetPassword from "@modules/account/components/reset-password"
import PasswordTemplate from "@modules/account/templates/password-template"

export const metadata: Metadata = {
  title: "Nouveau mot de passe | Domaine de Long-Pech",
  description: "Choisissez un nouveau mot de passe pour votre compte.",
  robots: { index: false },
  // The address holds the reset token: never pass it on to another site.
  referrer: "no-referrer",
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams

  return (
    <PasswordTemplate title="Nouveau mot de passe.">
      <ResetPassword token={typeof token === "string" ? token : null} />
    </PasswordTemplate>
  )
}
