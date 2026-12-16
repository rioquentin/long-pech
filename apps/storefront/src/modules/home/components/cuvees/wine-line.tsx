"use client"

import { AnimatePresence, motion } from "motion/react"
import { useReducedMotion } from "@lib/hooks/use-reduced-motion"
import { useState } from "react"

import type { CuveeLine } from "@lib/data/cuvees"
import { convertToLocale } from "@lib/util/money"
import { formatAbv, WINE_COLOR_STYLES, wineStyleLabel } from "@lib/util/wine"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * One cuvée on the wine list: name, colour, grapes, vintage and price, like a
 * line on a restaurant's wine list. Hovering or focusing it unfolds a short
 * tasting note. The whole line links to the cuvée's page.
 */
export default function WineLine({
  cuvee,
  label = cuvee.name,
}: {
  cuvee: CuveeLine
  /** Name shown on the list, when shorter than the product name. */
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const color = WINE_COLOR_STYLES[cuvee.color]
  const details = [
    wineStyleLabel(cuvee.color, cuvee.mention),
    cuvee.grapes.join(", "),
    cuvee.appellation,
  ].filter(Boolean)

  return (
    <li className="border-b border-pierre/80 last:border-b-0">
      <LocalizedClientLink
        href={`/products/${cuvee.handle}`}
        className="group block py-4 focus-visible:outline-none"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        <div className="flex items-baseline gap-x-3">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 translate-y-[-1px] rounded-full ring-1 ring-encre/15"
            style={{ backgroundColor: color.swatch }}
          />
          <span className="font-display text-[1.35rem] leading-tight text-encre transition-colors group-hover:text-brique group-focus-visible:text-brique">
            {label}
          </span>
          {/* Dotted leader, as on a printed wine list. */}
          <span
            aria-hidden="true"
            className="mb-[0.3em] min-w-6 flex-1 border-b border-dotted border-encre-2/40"
          />
          <span className="shrink-0 text-[13px] tabular-nums text-encre-2">
            {cuvee.vintage ?? "Non millésimé"}
          </span>
          <span className="w-24 shrink-0 text-right text-[13px] tabular-nums text-encre">
            {cuvee.soldOut
              ? "Épuisé"
              : cuvee.price
              ? convertToLocale({
                  amount: cuvee.price.amount,
                  currency_code: cuvee.price.currency_code,
                  locale: "fr-FR",
                })
              : "Prix à venir"}
          </span>
        </div>
        <p className="mt-1.5 pl-[1.375rem] text-[11px] font-semibold uppercase leading-relaxed tracking-[0.14em] text-encre-2">
          {details.join(" · ")}
        </p>

        <AnimatePresence initial={false}>
          {open && (cuvee.note || cuvee.abv) && (
            <motion.div
              initial={reduceMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <p className="max-w-[56ch] pl-[1.375rem] pt-3 font-display text-[15px] italic leading-relaxed text-encre-2">
                {cuvee.note}
                {cuvee.abv != null && (
                  <span className="not-italic font-text text-[12px] text-encre-2/80">
                    {cuvee.note ? " · " : ""}
                    {formatAbv(cuvee.abv)}
                  </span>
                )}
              </p>
              <p className="pl-[1.375rem] pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-brique">
                Voir la cuvée →
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </LocalizedClientLink>
    </li>
  )
}
