"use client"

import { useState } from "react"

import type { CuveeRange, WineColor } from "@lib/data/cuvees"
import { nameWithinRange, WINE_COLOR_STYLES } from "@lib/util/wine"
import WineLine from "@modules/home/components/cuvees/wine-line"

const COLOR_ORDER: WineColor[] = [
  "red",
  "rose",
  "white_dry",
  "white_sweet",
  "sparkling",
]

/** Plural labels of the colour filter. */
const FILTER_LABELS: Record<WineColor, string> = {
  red: "Rouges",
  rose: "Rosés",
  white_dry: "Blancs secs",
  white_sweet: "Blancs doux",
  sparkling: "Bulles",
}

/**
 * The cellar's wines by range, as on the home wine list, with a filter by
 * colour. Only the colours the shown ranges hold are offered.
 */
export default function CaveList({ ranges }: { ranges: CuveeRange[] }) {
  const [color, setColor] = useState<WineColor | null>(null)

  const counts = new Map<WineColor, number>()
  for (const range of ranges) {
    for (const cuvee of range.cuvees) {
      counts.set(cuvee.color, (counts.get(cuvee.color) ?? 0) + 1)
    }
  }
  const colors = COLOR_ORDER.filter((c) => counts.has(c))
  const total = [...counts.values()].reduce((sum, n) => sum + n, 0)

  const shown = ranges
    .map((range) => ({
      ...range,
      cuvees: range.cuvees.filter((c) => !color || c.color === color),
    }))
    .filter((range) => range.cuvees.length)

  const chip = (active: boolean) =>
    [
      "inline-flex h-10 shrink-0 items-center gap-x-2 border px-4 text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre",
      active
        ? "border-encre bg-encre text-craie"
        : "border-pierre bg-transparent text-encre hover:border-encre",
    ].join(" ")

  return (
    <div>
      {colors.length > 1 && (
        <div
          role="group"
          aria-label="Filtrer par couleur"
          className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          <button
            type="button"
            aria-pressed={color === null}
            onClick={() => setColor(null)}
            className={chip(color === null)}
          >
            Tous <span className="tabular-nums opacity-70">{total}</span>
          </button>
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={color === c}
              onClick={() => setColor(color === c ? null : c)}
              className={chip(color === c)}
            >
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full ring-1 ring-encre/15"
                style={{ backgroundColor: WINE_COLOR_STYLES[c].swatch }}
              />
              {FILTER_LABELS[c]}
              <span className="tabular-nums opacity-70">{counts.get(c)}</span>
            </button>
          ))}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {shown.reduce((sum, r) => sum + r.cuvees.length, 0)} cuvées affichées
      </p>

      <div className="mt-12 grid gap-x-16 gap-y-16 lg:grid-cols-2">
        {shown.map((range) => (
          <section key={range.handle} aria-labelledby={`range-${range.handle}`}>
            <div className="border-b-2 border-encre pb-4">
              <h2
                id={`range-${range.handle}`}
                className="font-display text-[1.9rem] leading-tight"
              >
                {range.title}
              </h2>
              {range.tagline && (
                <p className="mt-1 font-display text-[15px] italic text-brique">
                  {range.tagline}
                </p>
              )}
              {ranges.length > 1 && range.description && (
                <p className="mt-3 max-w-[52ch] text-[14px] leading-relaxed text-encre-2">
                  {range.description}
                </p>
              )}
            </div>
            <ul>
              {range.cuvees.map((cuvee) => (
                <WineLine
                  key={cuvee.handle}
                  cuvee={cuvee}
                  label={nameWithinRange(cuvee.name, range.title)}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
