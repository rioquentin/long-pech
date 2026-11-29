/**
 * Texts of the "Le domaine" page, from the archived showcase site (tag
 * vitrine-v1, content/fr/pages.json, "domaine"), to be reread by Sandra.
 */

export const DOMAIN_CHAPTERS = [
  { id: "colline", number: "I", title: "La colline" },
  { id: "famille", number: "II", title: "La famille" },
  { id: "vigne-chai", number: "III", title: "À la vigne et au chai" },
  { id: "saisons", number: "IV", title: "Au fil des saisons" },
  { id: "engagement", number: "V", title: "L'engagement" },
] as const

export const HILL_TEXT = [
  "Pech veut dire colline en occitan. Long-Pech, c'est la longue colline : un sol d'argile et de calcaire, des parcelles toutes en coteaux, rive droite du Tarn.",
  "Le chai est sur la crête. De là-haut, le regard fait le tour complet du paysage.",
]

export const PEOPLE = [
  {
    name: "Sandra Bastide",
    role: "Vigneronne indépendante",
    text: "Elle assure le travail de la vigne, la vinification, la commercialisation et l'accueil à la propriété. Elle signe les cuvées de la gamme Les Signatures.",
  },
  {
    name: "L'équipe",
    role: "De la taille aux vendanges",
    text: "Du chai au caveau, l'équipe accompagne Sandra toute l'année.",
    missing: "prénoms et rôles des membres de l'équipe",
  },
]

export const WORK = [
  {
    title: "À la vigne",
    text: "Le sol est travaillé en intégralité, dans le respect de l'environnement et de la plante.",
  },
  {
    title: "Au chai",
    text: "Le mauzac de la méthode ancestrale et les blancs doux sont vendangés à la main. Les vins fermentent et s'élèvent en cuve ciment. Jean-Gabriel passe 12 mois en fûts de chêne de 400 litres, Mon Occimore 30 mois en fût, sans ouillage.",
    cuvees: [
      { handle: "jean-gabriel-rouge", name: "Jean-Gabriel" },
      { handle: "occimore", name: "Mon Occimore" },
    ],
  },
]

export const SEASONS = [
  { name: "Hiver", text: "La taille, cep après cep." },
  {
    name: "Printemps",
    text: "La vigne débourre. Les hirondelles reviennent nicher au chai.",
  },
  {
    name: "Été",
    text: "Le raisin change de couleur : c'est la véraison.",
  },
  {
    name: "Automne",
    text: "Les vendanges. Les blancs doux sont récoltés à la main, pendant l'été indien.",
  },
]

export const COMMITMENT = {
  title: "Cultiver aujourd'hui, préserver demain.",
  text: "La certification Haute Valeur Environnementale, niveau 3, porte sur l'ensemble de l'exploitation : biodiversité, protection de la vigne, fertilisation, gestion de l'eau.",
  missing:
    "année d'obtention de la certification HVE et pratiques concrètes (enherbement, haies…)",
}
