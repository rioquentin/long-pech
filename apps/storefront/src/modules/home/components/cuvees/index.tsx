import { listCuveeRanges } from "@lib/data/cuvees"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import WineLine from "./wine-line"

/**
 * On a wine list, a cuvée named after its range is listed by what sets it
 * apart: "L'Envol des Hirondelles Sauvignon" reads "Sauvignon" under the
 * "L'Envol des Hirondelles" heading.
 */
function nameWithinRange(name: string, rangeTitle: string): string {
  const prefix = `${rangeTitle} `
  return name.startsWith(prefix) ? name.slice(prefix.length) : name
}

/**
 * Home "les cuvées" section: the domain's wines as a restaurant wine list,
 * one chapter per range. Works without bottle photos.
 */
export default async function Cuvees({ countryCode }: { countryCode: string }) {
  const ranges = await listCuveeRanges(countryCode)
  if (!ranges.length) {
    return null
  }
  const count = ranges.reduce((sum, range) => sum + range.cuvees.length, 0)

  return (
    <section
      aria-labelledby="cuvees-title"
      className="relative bg-craie bg-grain font-text text-encre"
    >
      <div className="content-container py-24 lg:py-36">
        <header className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
            Les vins
          </p>
          <h2
            id="cuvees-title"
            className="mt-5 font-display text-[2.2rem] leading-[1.08] text-balance lg:text-[clamp(2.6rem,3.6vw,3.75rem)]"
          >
            La carte du domaine.
          </h2>
          <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-encre-2 lg:text-lg">
            {ranges.length} gammes, {count} cuvées, toutes nées sur le coteau du
            Long Pech.
          </p>
        </header>

        <div className="mt-16 grid gap-x-16 gap-y-16 lg:mt-20 lg:grid-cols-2">
          {ranges.map((range) => (
            <div key={range.handle}>
              <div className="border-b-2 border-encre pb-4">
                <h3 className="font-display text-[1.9rem] leading-tight">
                  {range.title}
                </h3>
                {range.tagline && (
                  <p className="mt-1 font-display text-[15px] italic text-brique">
                    {range.tagline}
                  </p>
                )}
                {range.description && (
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
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start gap-y-6 border-t border-pierre pt-8 lg:flex-row lg:items-center lg:justify-between">
          <LocalizedClientLink
            href="/store"
            className="inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
          >
            Toute la cave
          </LocalizedClientLink>
          <p className="text-[12px] text-encre-2">
            L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer
            avec modération.
          </p>
        </div>
      </div>
    </section>
  )
}
