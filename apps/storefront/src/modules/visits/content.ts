import type { VisitFormula } from "@lib/data/visits"

/**
 * The visit formulas, from the archived showcase site (tag vitrine-v1,
 * content/fr/offers.json). Duration, price and some conditions are still to
 * be given by the domain (`missing`).
 */
export type VisitOffer = {
  formula: VisitFormula
  title: string
  summary: string
  includes: string[]
  audience: string | null
  booking: string | null
  missing: {
    audience?: string
    duration: string
    price: string
    booking?: string
    includes?: string
  }
}

export const VISIT_OFFERS: VisitOffer[] = [
  {
    formula: "tasting",
    title: "Dégustation au caveau",
    summary:
      "Sandra ou un membre de l'équipe vous présente la gamme, du blanc perlé au rouge élevé en fût.",
    includes: [
      "Présentation du domaine et de la colline",
      "Dégustation commentée de la gamme",
      "Vente à la propriété",
    ],
    audience: "Particuliers et petits groupes",
    booking: null,
    missing: {
      duration: "durée d'une dégustation",
      price: "tarif ou gratuité",
      booking: "avec ou sans rendez-vous",
    },
  },
  {
    formula: "pass_vigneron",
    title: "Pass Vigneron",
    summary: "La visite complète, de la vigne au chai, puis la dégustation.",
    includes: ["Visite du domaine", "Dégustation", "Une bouteille offerte"],
    audience: null,
    booking: "Sur réservation",
    missing: {
      audience: "nombre de personnes",
      duration: "durée",
      price: "tarif",
    },
  },
  {
    formula: "group",
    title: "Visite de groupe",
    summary:
      "Pour les associations, les entreprises et les familles nombreuses.",
    includes: ["Visite du domaine", "Dégustation commentée"],
    audience: "De 6 à 20 personnes",
    booking: "Sur réservation",
    missing: {
      duration: "durée",
      price: "tarif par personne",
      includes: "autres prestations pour les groupes",
    },
  },
]

/** Practical information still to be given by the domain. */
export const VISIT_PRACTICAL_MISSING = [
  "langues parlées pendant la visite",
  "accessibilité du caveau et du chai aux personnes à mobilité réduite",
  "accueil des enfants, des chiens, des camping-cars",
]
