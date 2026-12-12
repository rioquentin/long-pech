import {
  button,
  layout,
  paragraph,
  smallPrint,
  textLayout,
  type EmailContent,
} from "./layout"

/**
 * To a customer or an admin user who forgot their password. The link works once, for the 15
 * minutes Medusa gives a reset token.
 */
export const passwordResetEmail = (
  resetUrl: string,
  { admin }: { admin: boolean },
): EmailContent => {
  const account = admin
    ? "de votre accès à l'administration de la boutique"
    : "de votre compte"
  const intro = `Vous avez demandé à changer le mot de passe ${account}. Choisissez-en un nouveau avec le lien ci-dessous : il est valable 15 minutes et ne sert qu'une fois.`
  const ignore =
    "Vous n'avez rien demandé ? Ignorez ce message, votre mot de passe ne change pas."

  return {
    subject: "Choisissez un nouveau mot de passe",
    html: layout({
      title: "Choisissez un nouveau mot de passe.",
      preview: "Le lien est valable 15 minutes.",
      toCustomer: !admin,
      content: [
        paragraph("Bonjour,"),
        paragraph(intro),
        button(resetUrl, "Choisir un mot de passe"),
        smallPrint(ignore),
      ],
    }),
    text: textLayout(["Bonjour,", intro, resetUrl, ignore], !admin),
  }
}
