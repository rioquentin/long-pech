/**
 * The Gaillac grapes grown at the domain, from the archived showcase site
 * (tag vitrine-v1, content/fr/grapes.json). `variety` is the name used on the
 * cuvées' blends in Medusa: the section lists the cuvées that contain it.
 */
export type NativeGrape = {
  variety: string
  color: "red" | "white"
  aka: string
  summary: string
  /** Cut-out ampelography plate (public/images/grapes), when one exists. */
  plate: { src: string; width: number; height: number } | null
}

export const NATIVE_GRAPES: NativeGrape[] = [
  {
    variety: "Braucol",
    color: "red",
    aka: "Aussi appelé fer servadou.",
    summary:
      "Le rouge emblématique de Gaillac. Il donne des vins colorés, aux arômes de cassis et aux notes poivrées.",
    plate: { src: "/images/grapes/braucol.webp", width: 720, height: 1061 },
  },
  {
    variety: "Duras",
    color: "red",
    aka: "Un des plus anciens cépages du Gaillacois.",
    summary:
      "Il apporte de la finesse et une signature poivrée. On l'assemble le plus souvent avec le braucol.",
    plate: { src: "/images/grapes/duras.webp", width: 720, height: 969 },
  },
  {
    variety: "Mauzac",
    color: "white",
    aka: "Le cépage de la méthode ancestrale gaillacoise.",
    summary:
      "Reconnaissable à ses arômes de pomme et de poire. Il se décline en blanc sec, en doux et en effervescent.",
    plate: { src: "/images/grapes/mauzac.webp", width: 720, height: 1266 },
  },
  {
    variety: "Loin-de-l'œil",
    color: "white",
    aka: "« Len de l'el » en occitan.",
    summary:
      "Sa grappe pousse au bout d'un long pédoncule, loin du bourgeon, que les vignerons appellent l'œil. Il se prête bien aux vins doux.",
    plate: {
      src: "/images/grapes/loin-de-l-oeil.webp",
      width: 720,
      height: 1160,
    },
  },
  {
    variety: "Prunelard",
    color: "red",
    aka: "Un vieux cépage gaillacois, replanté depuis quelques décennies.",
    summary:
      "Peu répandu, il entre en petite proportion dans les assemblages de rouges.",
    plate: null,
  },
]

export const GRAPE_COLOR_LABELS: Record<NativeGrape["color"], string> = {
  red: "Cépage rouge",
  white: "Cépage blanc",
}
