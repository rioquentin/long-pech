/**
 * The family's story, from the archived showcase site (tag vitrine-v1,
 * content/fr/pages.json, "domaine"), to be reread by Sandra.
 */

export type RegisterEntry = {
  /** A year, or a word when the year is not known yet. */
  when: string
  /** True when `when` is a word, not a year (set in italics). */
  undated?: boolean
  text: string
  /** Handle of the cuvée the entry is about, linked when it exists. */
  cuvee?: string
}

export const FAMILY_REGISTER: RegisterEntry[] = [
  { when: "1930", text: "Victor Maurel crée le domaine." },
  {
    // Year of the handover still to be given by the domain.
    when: "Ensuite",
    undated: true,
    text: "Marius, son fils, prend la suite.",
  },
  {
    when: "1989",
    text: "Colette, fille aînée de Marius, et Christian Bastide élaborent leurs premières cuvées en bouteille.",
  },
  {
    when: "2005",
    text: "Mathieu, l'un des premiers rouges du domaine.",
    cuvee: "mathieu",
  },
  {
    when: "2008",
    text: "La Boussole naît d'un partenariat avec l'Association Lapérouse d'Albi.",
    cuvee: "la-boussole",
  },
  {
    when: "Aujourd'hui",
    undated: true,
    text: "Sandra Bastide, fille de Colette et Christian, mène le domaine avec son équipe.",
  },
]

/** Cuvées named after the family, and who they are named after. */
export const FAMILY_NAMES: { cuvee: string; name: string; who: string }[] = [
  { cuvee: "mathieu", name: "Mathieu", who: "Le fils aîné de Sandra" },
  {
    cuvee: "michael-vendange-tardive",
    name: "Michaël",
    who: "Son fils cadet",
  },
  { cuvee: "raphael", name: "Raphaël", who: "Son filleul" },
  {
    cuvee: "jean-gabriel-rouge",
    name: "Jean-Gabriel",
    who: "Jean et Gabriel, les aïeux vignerons",
  },
]

export const SWALLOWS = {
  title: "Sous le signe des hirondelles",
  text: "Le chai est une ancienne bergerie. Chaque printemps, les hirondelles reviennent y nicher. Elles sont devenues l'emblème du domaine : on les retrouve sur le logo et sur chaque gamme.",
}
