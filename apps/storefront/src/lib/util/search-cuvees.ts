import type { CuveeLine, CuveeRange, WineColor } from "@lib/data/cuvees"
import { wineStyleLabel } from "@lib/util/wine"

/** Words a customer may type for each style, besides its label. */
const COLOR_WORDS: Record<WineColor, string> = {
  red: "rouge",
  rose: "rosé",
  white_dry: "blanc sec",
  white_sweet: "blanc doux moelleux liquoreux vendanges tardives",
  sparkling: "effervescent bulles pétillant mousseux",
}

/** Lower case, no accents, ligatures spelled out, punctuation as spaces. */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

const words = (text: string) => normalizeSearchText(text).split(" ")

type Indexed = { cuvee: CuveeLine; name: string[]; all: string[] }

const index = (cuvee: CuveeLine, rangeTitle: string): Indexed => {
  const name = words(cuvee.name)
  const all = words(
    [
      cuvee.name,
      rangeTitle,
      wineStyleLabel(cuvee.color, cuvee.mention),
      COLOR_WORDS[cuvee.color],
      cuvee.grapes.join(" "),
      cuvee.appellation ?? "",
      cuvee.vintage ? String(cuvee.vintage) : "",
    ].join(" ")
  )
  return { cuvee, name, all }
}

const hasPrefix = (list: string[], token: string) =>
  list.some((word) => word.startsWith(token))

/**
 * The cuvées matching a query, best first. Every word typed must start a word
 * of the cuvée's name, range, style, grapes, appellation or vintage, so
 * "braucol", "rosé", "blanc doux" or "2022" all work, with or without accents.
 * Cuvées whose name matches come first; otherwise the catalogue order is kept.
 */
export function searchCuvees(ranges: CuveeRange[], query: string): CuveeLine[] {
  const tokens = words(query).filter(Boolean)
  if (!tokens.length) {
    return []
  }
  return ranges
    .flatMap((range) => range.cuvees.map((cuvee) => index(cuvee, range.title)))
    .filter((entry) => tokens.every((token) => hasPrefix(entry.all, token)))
    .map((entry, position) => ({
      entry,
      position,
      score: tokens.filter((token) => hasPrefix(entry.name, token)).length,
    }))
    .sort((a, b) => b.score - a.score || a.position - b.position)
    .map(({ entry }) => entry.cuvee)
}
