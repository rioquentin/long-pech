/**
 * Medusa's sign-in and sign-up errors, in French. Unknown errors get a
 * generic message rather than English technical text.
 */
const KNOWN_ERRORS: [RegExp, string][] = [
  [/invalid email or password/i, "E-mail ou mot de passe incorrect."],
  [
    /already exists/i,
    "Un compte existe déjà avec cette adresse e-mail. Connectez-vous.",
  ],
  [/not supported/i, "Ce mode de connexion n'est pas disponible."],
]

export function accountErrorMessage(error: string | null | undefined) {
  if (!error) {
    return null
  }
  // Already in French: the backend's limit on repeated sign-ins.
  const tooMany = error.match(/Trop de tentatives.*/)
  if (tooMany) {
    return tooMany[0]
  }
  const known = KNOWN_ERRORS.find(([pattern]) => pattern.test(error))
  return known ? known[1] : "Une erreur est survenue. Réessayez."
}
