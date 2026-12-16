import type { CuveeRange } from "@lib/data/cuvees"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import CaveList from "../components/cave-list"

/**
 * The cellar: every cuvée (`/store`) or one range (`/collections/:handle`),
 * laid out as the home wine list, with the other ranges one click away.
 */
export default function CaveTemplate({
  ranges,
  current,
}: {
  /** Every range, in order. */
  ranges: CuveeRange[]
  /** Handle of the range shown alone, if any. */
  current?: string
}) {
  const range = current ? ranges.find((r) => r.handle === current) : undefined
  const shown = range ? [range] : ranges
  const count = ranges.reduce((sum, r) => sum + r.cuvees.length, 0)

  const navLink = (active: boolean) =>
    [
      "border-b pb-1 transition-colors",
      active
        ? "border-brique text-encre"
        : "border-transparent text-encre-2 hover:text-encre",
    ].join(" ")

  return (
    <div className="bg-craie bg-grain font-text text-encre">
      <div className="content-container pb-24 pt-12 lg:pb-36 lg:pt-20">
        <header className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
            {range ? "Une gamme du domaine" : "Les vins"}
          </p>
          <h1 className="mt-5 font-display text-[2.4rem] leading-[1.05] text-balance lg:text-[clamp(2.8rem,4vw,4.25rem)]">
            {range ? `${range.title}.` : "La cave."}
          </h1>
          {range ? (
            <>
              {range.tagline && (
                <p className="mt-4 font-display text-lg italic text-brique">
                  {range.tagline}
                </p>
              )}
              {range.description && (
                <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-encre-2 lg:text-lg">
                  {range.description}
                </p>
              )}
            </>
          ) : (
            <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-encre-2 lg:text-lg">
              {count} cuvées en {ranges.length} gammes, toutes nées sur le
              coteau du Long Pech. Prix à la bouteille, dégressifs dès 3
              bouteilles d&apos;un même vin.
            </p>
          )}
        </header>

        <nav
          aria-label="Gammes"
          className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-b border-pierre pb-5 text-[12px] font-semibold uppercase tracking-[0.16em]"
        >
          <LocalizedClientLink
            href="/store"
            aria-current={range ? undefined : "page"}
            className={navLink(!range)}
          >
            Toute la cave
          </LocalizedClientLink>
          {ranges.map((r) => (
            <LocalizedClientLink
              key={r.handle}
              href={`/collections/${r.handle}`}
              aria-current={r.handle === current ? "page" : undefined}
              className={navLink(r.handle === current)}
            >
              {r.title}
            </LocalizedClientLink>
          ))}
        </nav>

        <div className="mt-10">
          {shown.length ? (
            <CaveList key={current ?? "all"} ranges={shown} />
          ) : (
            <p className="font-display text-lg italic text-encre-2">
              Aucune cuvée en vente pour le moment.
            </p>
          )}
        </div>

        <div className="mt-16 flex flex-col gap-y-3 border-t border-pierre pt-8 text-[12px] text-encre-2 lg:flex-row lg:justify-between">
          <p>
            Livraison en France continentale, offerte dès 12 bouteilles. Retrait
            gratuit au domaine.{" "}
            <LocalizedClientLink
              href="/livraison"
              className="underline underline-offset-4 hover:text-encre"
            >
              La livraison
            </LocalizedClientLink>
          </p>
          <p>
            L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer
            avec modération.
          </p>
        </div>
      </div>
    </div>
  )
}
