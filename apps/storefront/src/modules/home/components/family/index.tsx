import Image from "next/image"

import { listCuveeRanges } from "@lib/data/cuvees"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import { FAMILY_NAMES, FAMILY_REGISTER, SWALLOWS } from "./content"
import RegisterRule from "./register-rule"

/**
 * Home "une colline, quatre générations" section: the family register from
 * 1930 to Sandra, the swallows of the cellar, then the cuvées that carry the
 * family's first names, drawn as small labels.
 */
export default async function Family({ countryCode }: { countryCode: string }) {
  // Only link to cuvées that exist in the catalogue.
  const handles = new Set(
    (await listCuveeRanges(countryCode)).flatMap((range) =>
      range.cuvees.map((cuvee) => cuvee.handle)
    )
  )
  const names = FAMILY_NAMES.filter((entry) => handles.has(entry.cuvee))

  return (
    <section
      aria-labelledby="famille-title"
      className="relative bg-craie bg-grain font-text text-encre"
    >
      <div className="content-container py-28 lg:py-44">
        <div className="grid gap-y-16 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              La famille
            </p>
            <h2
              id="famille-title"
              className="mt-5 font-display text-[2.2rem] leading-[1.08] text-balance lg:text-[clamp(2.6rem,3.6vw,3.75rem)]"
            >
              Une colline, quatre générations.
            </h2>
            <p className="mt-6 max-w-[42ch] text-base leading-relaxed text-encre-2 lg:text-lg">
              Long-Pech est une affaire de famille depuis 1930. Sandra Bastide
              en est la quatrième génération.
            </p>

            <div className="mt-14 max-w-[42ch] border-t border-pierre pt-8 lg:mt-20">
              <div className="flex items-center gap-x-4">
                <h3 className="font-display text-[1.35rem] italic leading-snug">
                  {SWALLOWS.title}
                </h3>
                <Image
                  src="/images/hero/hirondelle-en-vol.webp"
                  alt=""
                  width={900}
                  height={998}
                  sizes="40px"
                  className="w-10 shrink-0 -translate-y-2 -rotate-12 brightness-0"
                />
              </div>
              <p className="mt-4 text-[14.5px] leading-relaxed text-encre-2">
                {SWALLOWS.text}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:pt-3">
            <RegisterRule>
              {FAMILY_REGISTER.map((entry) => (
                <li
                  key={entry.when}
                  className="grid gap-y-1 py-5 sm:grid-cols-[7.5rem_2rem_1fr] sm:items-baseline"
                >
                  <span
                    className={
                      entry.undated
                        ? "font-display text-[1.15rem] italic text-encre-2"
                        : "font-display text-[1.6rem] leading-none tabular-nums"
                    }
                  >
                    {entry.when}
                  </span>
                  <span
                    aria-hidden="true"
                    className="relative hidden size-2.5 justify-self-center rounded-full bg-craie ring-1 ring-encre sm:block"
                  />
                  <p className="text-[15.5px] leading-relaxed text-encre-2">
                    {entry.text}
                    {entry.cuvee && handles.has(entry.cuvee) && (
                      <>
                        {" "}
                        <LocalizedClientLink
                          href={`/products/${entry.cuvee}`}
                          className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] text-brique underline-offset-4 hover:underline"
                        >
                          La cuvée →
                        </LocalizedClientLink>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </RegisterRule>
          </div>
        </div>

        {names.length > 0 && (
          <div className="mt-28 lg:mt-40">
            <div className="flex flex-col gap-y-3 lg:flex-row lg:items-end lg:justify-between">
              <h3 className="font-display text-[1.9rem] leading-tight">
                Les prénoms sur les étiquettes
              </h3>
              <p className="max-w-[46ch] text-[14.5px] leading-relaxed text-encre-2">
                Sandra a grandi sur la colline. Chaque cuvée ci‑dessous porte un
                prénom de la famille.
              </p>
            </div>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {names.map((entry) => (
                <li key={entry.cuvee}>
                  <LocalizedClientLink
                    href={`/products/${entry.cuvee}`}
                    className="group block border border-encre/25 bg-[#f6f1e6] p-1.5 transition-colors hover:border-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
                  >
                    <span className="flex flex-col items-center border border-encre/20 px-5 py-8 text-center">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-encre-2">
                        Domaine de Long-Pech
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-3 h-px w-8 bg-brique"
                      />
                      <span className="mt-5 font-display text-[1.75rem] leading-tight transition-colors group-hover:text-brique">
                        {entry.name}
                      </span>
                      <span className="mt-2 font-display text-[15px] italic text-encre-2">
                        {entry.who}
                      </span>
                    </span>
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
