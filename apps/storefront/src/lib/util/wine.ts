import type { WineColor } from "@lib/data/cuvees"

/** Label and colour code of each wine style; the swatch is always shown with its label. */
export const WINE_COLOR_STYLES: Record<
  WineColor,
  { label: string; swatch: string }
> = {
  red: { label: "Rouge", swatch: "#7a1f2b" },
  rose: { label: "Rosé", swatch: "#d99a96" },
  white_dry: { label: "Blanc sec", swatch: "#e2d5a2" },
  white_sweet: { label: "Blanc doux", swatch: "#b8862b" },
  sparkling: { label: "Effervescent", swatch: "#cfc6a4" },
}

/** 12.5 -> "12,5 % vol." */
export const formatAbv = (abv: number) =>
  `${abv.toLocaleString("fr-FR")} % vol.`

/** "Rouge", or "Effervescent brut" when the cuvée has a mention. */
export const wineStyleLabel = (color: WineColor, mention: string | null) =>
  WINE_COLOR_STYLES[color].label + (mention ? ` ${mention.toLowerCase()}` : "")

/**
 * A cuvée named after its range is known by what sets it apart within it:
 * "L'Envol des Hirondelles Sauvignon" reads "Sauvignon" under that range.
 */
export function nameWithinRange(name: string, rangeTitle: string): string {
  const prefix = `${rangeTitle} `
  return name.startsWith(prefix) ? name.slice(prefix.length) : name
}

/** [16, 16] -> "16 °C"; [6, 8] -> "6 à 8 °C". */
export function formatServingTemperature(
  min: number | null,
  max: number | null
): string | null {
  if (min == null && max == null) {
    return null
  }
  if (min == null || max == null || min === max) {
    return `${min ?? max} °C`
  }
  return `${min} à ${max} °C`
}
