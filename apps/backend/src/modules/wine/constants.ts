/** Wine colours / styles, stored on the cuvée. */
export const WINE_COLORS = [
  "red",
  "rose",
  "white_dry",
  "white_sweet",
  "sparkling",
] as const

export type WineColor = (typeof WINE_COLORS)[number]

export const WINE_COLOR_LABELS: Record<WineColor, string> = {
  red: "Rouge",
  rose: "Rosé",
  white_dry: "Blanc sec",
  white_sweet: "Blanc doux",
  sparkling: "Effervescent",
}

/**
 * Bottle formats sold by the domain. The label is the value of the product's
 * "Format" option; volume and bottle equivalent are used for cartons and
 * shipping.
 */
export const BOTTLE_FORMATS = [
  { code: "half", label: "37,5 cl", volume_ml: 375, bottle_equivalent: 0.5 },
  { code: "fifty", label: "50 cl", volume_ml: 500, bottle_equivalent: 2 / 3 },
  { code: "standard", label: "75 cl", volume_ml: 750, bottle_equivalent: 1 },
  { code: "magnum", label: "Magnum 150 cl", volume_ml: 1500, bottle_equivalent: 2 },
] as const

export type BottleFormat = (typeof BOTTLE_FORMATS)[number]

/** Names of the product options that make up the wine variants. */
export const WINE_OPTION_TITLES = {
  vintage: "Millésime",
  format: "Format",
} as const

export function bottleFormatByLabel(label: string): BottleFormat | undefined {
  return BOTTLE_FORMATS.find((format) => format.label === label)
}
