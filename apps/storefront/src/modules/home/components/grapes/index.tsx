import Image from "next/image"

import { listCuveeRanges } from "@lib/data/cuvees"
import { WINE_COLOR_STYLES } from "@lib/util/wine"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import { GRAPE_COLOR_LABELS, NATIVE_GRAPES, type NativeGrape } from "./content"
import PlateReveal from "./plate-reveal"

type CuveeLink = { handle: string; name: string }

const GRAPE_SWATCHES: Record<NativeGrape["color"], string> = {
  red: WINE_COLOR_STYLES.red.swatch,
  white: WINE_COLOR_STYLES.white_dry.swatch,
}

/** The cuvées that contain a grape, as inline links. */
function CuveeLinks({ cuvees }: { cuvees: CuveeLink[] }) {
  if (!cuvees.length) {
    return null
  }
  return (
    <p className="mt-5 text-[13px] leading-relaxed text-encre-2">
      <span className="mr-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
        Dans nos cuvées
      </span>
      {cuvees.map((cuvee, index) => (
        <span key={cuvee.handle}>
          {index > 0 && ", "}
          <LocalizedClientLink
            href={`/products/${cuvee.handle}`}
            className="whitespace-nowrap text-encre underline decoration-pierre underline-offset-4 transition-colors hover:text-brique hover:decoration-brique"
          >
            {cuvee.name}
          </LocalizedClientLink>
        </span>
      ))}
    </p>
  )
}

/** A grape's herbarium tag: colour, name, other name, what it gives. */
function GrapeTag({
  grape,
  cuvees,
}: {
  grape: NativeGrape
  cuvees: CuveeLink[]
}) {
  return (
    <div className="border-t border-encre pt-5">
      <p className="flex items-center gap-x-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
        <span
          aria-hidden="true"
          className="size-2 rounded-full ring-1 ring-encre/15"
          style={{ backgroundColor: GRAPE_SWATCHES[grape.color] }}
        />
        {GRAPE_COLOR_LABELS[grape.color]}
      </p>
      <h3 className="mt-3 font-display text-[1.75rem] leading-tight">
        {grape.variety}
      </h3>
      <p className="mt-1 font-display text-[15px] italic text-brique">
        {grape.aka}
      </p>
      <p className="mt-4 max-w-[40ch] text-[14.5px] leading-relaxed text-encre-2">
        {grape.summary}
      </p>
      <CuveeLinks cuvees={cuvees} />
    </div>
  )
}

/**
 * Home "les cépages d'ici" section: the Gaillac grapes grown at the domain,
 * each with its plate from Viala & Vermorel's ampelography and the cuvées
 * that contain it, then the better-known grapes the domain also grows.
 */
export default async function Grapes({ countryCode }: { countryCode: string }) {
  const ranges = await listCuveeRanges(countryCode)

  // Cuvées by grape variety, from the blends in the catalogue.
  const cuveesByGrape = new Map<string, CuveeLink[]>()
  for (const cuvee of ranges.flatMap((range) => range.cuvees)) {
    for (const variety of cuvee.grapes) {
      const list = cuveesByGrape.get(variety) ?? []
      list.push({ handle: cuvee.handle, name: cuvee.name })
      cuveesByGrape.set(variety, list)
    }
  }
  const nativeNames = new Set(NATIVE_GRAPES.map((grape) => grape.variety))
  const others = [...cuveesByGrape.entries()].filter(
    ([variety]) => !nativeNames.has(variety)
  )
  const withPlate = NATIVE_GRAPES.filter((grape) => grape.plate)
  const withoutPlate = NATIVE_GRAPES.filter((grape) => !grape.plate)

  return (
    <section
      aria-labelledby="cepages-title"
      className="relative bg-calcaire bg-grain font-text text-encre"
    >
      <div className="content-container py-28 lg:py-44">
        <header className="grid gap-y-6 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              Les cépages
            </p>
            <h2
              id="cepages-title"
              className="mt-5 font-display text-[2.2rem] leading-[1.08] text-balance lg:text-[clamp(2.6rem,3.6vw,3.75rem)]"
            >
              Braucol, duras, mauzac,{" "}
              <span className="whitespace-nowrap">loin-de-l&apos;œil.</span> Des
              noms d&apos;ici.
            </h2>
          </div>
          <p className="max-w-[44ch] text-base leading-relaxed text-encre-2 lg:col-span-4 lg:col-start-9 lg:text-lg">
            Ces cépages sont nés dans le Gaillacois et poussent rarement
            ailleurs. Voici ceux du domaine, et les cuvées où les trouver.
          </p>
        </header>

        <p className="mt-12 text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2 sm:hidden">
          Faites glisser →
        </p>
        {/* A row to swipe through on phones, a grid from `sm`. */}
        <ul className="no-scrollbar -mx-6 mt-5 flex snap-x snap-mandatory gap-x-6 overflow-x-auto px-6 pb-2 sm:mx-0 sm:mt-20 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-20 sm:overflow-visible sm:px-0 lg:mt-32 lg:grid-cols-4 lg:gap-x-14">
          {withPlate.map((grape, index) => (
            <li
              key={grape.variety}
              className="flex w-[80%] shrink-0 snap-start flex-col sm:w-auto"
            >
              {grape.plate && (
                <div className="mb-10 h-[260px] sm:h-[300px] lg:h-[340px]">
                  <PlateReveal index={index}>
                    <Image
                      src={grape.plate.src}
                      width={grape.plate.width}
                      height={grape.plate.height}
                      alt={`Grappe et feuille de ${grape.variety.toLowerCase()}, planche de l'Ampélographie de Viala et Vermorel`}
                      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
                      className="mx-auto h-[260px] w-auto object-contain sm:h-[300px] lg:h-[340px]"
                    />
                  </PlateReveal>
                </div>
              )}
              <GrapeTag
                grape={grape}
                cuvees={cuveesByGrape.get(grape.variety) ?? []}
              />
            </li>
          ))}
        </ul>

        <div className="mt-28 grid gap-x-10 gap-y-20 lg:mt-40 lg:grid-cols-2 lg:gap-x-24">
          {withoutPlate.map((grape) => (
            <GrapeTag
              key={grape.variety}
              grape={grape}
              cuvees={cuveesByGrape.get(grape.variety) ?? []}
            />
          ))}
          {others.length > 0 && (
            <div className="border-t border-encre pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
                Rouges et blancs
              </p>
              <h3 className="mt-3 font-display text-[1.75rem] leading-tight">
                Et aussi
              </h3>
              <p className="mt-4 max-w-[48ch] text-[14.5px] leading-relaxed text-encre-2">
                Des cépages plus connus, vinifiés seuls dans la gamme
                L&apos;Envol des Hirondelles ou en complément dans les
                assemblages.
              </p>
              <dl className="mt-5 divide-y divide-pierre">
                {others.map(([variety, cuvees]) => (
                  <div
                    key={variety}
                    className="grid gap-y-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-x-6"
                  >
                    <dt className="font-display text-[17px]">{variety}</dt>
                    <dd className="text-[13px] leading-relaxed text-encre-2 sm:pt-[0.2em]">
                      {cuvees.map((cuvee, index) => (
                        <span key={cuvee.handle}>
                          {index > 0 && ", "}
                          <LocalizedClientLink
                            href={`/products/${cuvee.handle}`}
                            className="whitespace-nowrap text-encre underline decoration-pierre underline-offset-4 transition-colors hover:text-brique hover:decoration-brique"
                          >
                            {cuvee.name}
                          </LocalizedClientLink>
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
