import { Metadata } from "next"

import LoginTemplate from "@modules/account/templates/login-template"

export const metadata: Metadata = {
  title: "Votre compte | Domaine de Long-Pech",
  description: "Connectez-vous ou créez votre compte.",
}

export default function Login() {
  return <LoginTemplate />
}
