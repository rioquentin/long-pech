import { Metadata } from "next"
import type { ReactNode } from "react"

import { listCuveeRanges } from "@lib/data/cuvees"
import { DOMAIN_CONTACT } from "@lib/domain"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChapterNav from "@modules/domain/components/chapter-nav"
import HillSection from "@modules/domain/components/hill-section"
import {
  COMMITMENT,
  DOMAIN_CHAPTERS,
  HILL_TEXT,
  PEOPLE,
  SEASONS,
  WORK,
} from "@modules/domain/content"
import FamilyRegister from "@modules/home/components/family/family-register"
import { ToComplete } from "@modules/legal/components/legal-page"
import { canonicalPath } from "@lib/util/site"

export const metadata: Metadata = {
  title: `Le domaine | ${DOMAIN_CONTACT.name}`,
  description:
    "Une longue colline d'argile et de calcaire au-dessus du Tarn, quatre générations de vignerons depuis 1930, le travail à la vigne et au chai.",
  alternates: { canonical: canonicalPath("/domaine") },
}

function Chapter({
  id,
  number,
  title,
  children,
}: {
  id: string
  number: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 border-t border-encre py-16 first:border-t-0 first:pt-0 lg:py-24"
    >
      <p className="font-display text-[15px] italic text-brique">
        Chapitre {number}
      </p>
      <h2
        id={`${id}-title`}
        className="mt-3 font-display text-[2rem] leading-tight lg:text-[2.6rem]"
      >
        {title}
      </h2>
      <div className="mt-10">{children}</div>
    </section>
  )
}

export default async function DomainePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const handles = new Set(
    (await listCuveeRanges(countryCode)).flatMap((range) =>
      range.cuvees.map((cuvee) => cuvee.handle)
    )
  )
  const [colline, famille, vigneChai, saisons, engagement] = DOMAIN_CHAPTERS

  return (
    <article className="bg-craie bg-grain font-text text-encre">
      <header className="content-container pb-16 pt-12 lg:pb-24 lg:pt-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
          Le domaine
        </p>
        <h1 className="mt-5 max-w-[16ch] font-display text-[2.6rem] leading-[1.04] text-balance lg:text-[clamp(3.2rem,5vw,5rem)]">
          La longue colline.
        </h1>
        <p className="mt-8 max-w-[44ch] font-display text-[1.3rem] leading-relaxed text-encre-2">
          Long-Pech est une affaire de famille depuis 1930. Sandra Bastide en
          est la quatrième génération.
        </p>
      </header>

      <div className="content-container grid gap-y-10 pb-24 lg:grid-cols-12 lg:gap-x-12 lg:pb-36">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28">
            <ChapterNav chapters={DOMAIN_CHAPTERS} />
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          <Chapter {...colline}>
            <div className="grid gap-y-6 lg:grid-cols-2 lg:gap-x-12">
              {HILL_TEXT.map((paragraph) => (
                <p
                  key={paragraph}
                  className="max-w-[46ch] text-[16px] leading-relaxed text-encre-2"
                >
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="mt-14">
              <HillSection />
            </div>
          </Chapter>

          <Chapter {...famille}>
            <div className="grid gap-y-14 lg:grid-cols-12 lg:gap-x-12">
              <div className="lg:col-span-7">
                <FamilyRegister cuveeHandles={handles} />
              </div>
              <ul className="space-y-10 lg:col-span-5">
                {PEOPLE.map((person) => (
                  <li key={person.name} className="border-t border-pierre pt-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-encre-2">
                      {person.role}
                    </p>
                    <h3 className="mt-2 font-display text-[1.6rem]">
                      {person.name}
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-encre-2">
                      {person.text}
                    </p>
                    {person.missing && (
                      <p className="mt-3 text-[14px]">
                        <ToComplete>{person.missing}</ToComplete>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </Chapter>

          <Chapter {...vigneChai}>
            <div className="grid gap-y-12 lg:grid-cols-2 lg:gap-x-12">
              {WORK.map((block) => (
                <div key={block.title}>
                  <h3 className="font-display text-[1.6rem]">{block.title}</h3>
                  <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-encre-2">
                    {block.text}
                  </p>
                  {block.cuvees && (
                    <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                      {block.cuvees
                        .filter((cuvee) => handles.has(cuvee.handle))
                        .map((cuvee) => (
                          <LocalizedClientLink
                            key={cuvee.handle}
                            href={`/products/${cuvee.handle}`}
                            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brique underline-offset-4 hover:underline"
                          >
                            {cuvee.name} →
                          </LocalizedClientLink>
                        ))}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Chapter>

          <Chapter {...saisons}>
            <ol className="grid gap-px overflow-hidden border border-pierre bg-pierre sm:grid-cols-2 xl:grid-cols-4">
              {SEASONS.map((season, index) => (
                <li key={season.name} className="bg-craie px-6 py-8">
                  <p className="font-display text-[13px] italic text-brique">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 font-display text-[1.45rem]">
                    {season.name}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-encre-2">
                    {season.text}
                  </p>
                </li>
              ))}
            </ol>
          </Chapter>

          <Chapter {...engagement}>
            <p className="max-w-[24ch] font-display text-[1.6rem] leading-snug">
              {COMMITMENT.title}
            </p>
            <p className="mt-5 max-w-[56ch] text-[16px] leading-relaxed text-encre-2">
              {COMMITMENT.text}
            </p>
            <p className="mt-4 text-[14px]">
              <ToComplete>{COMMITMENT.missing}</ToComplete>
            </p>
          </Chapter>

          <div className="mt-8 flex flex-col gap-y-6 border-t border-encre pt-12 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-display text-[2rem] leading-tight">
                La colline se visite.
              </p>
              <p className="mt-2 text-[15px] text-encre-2">
                Visite, dégustation et vente à la propriété.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <LocalizedClientLink
                href="/#venir"
                className="inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique"
              >
                Venir au domaine
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/store"
                className="inline-flex h-12 items-center border border-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-encre transition-colors hover:border-brique hover:text-brique"
              >
                Toute la cave
              </LocalizedClientLink>
            </div>
          </div>
          <p className="mt-10 text-[12px] text-encre-2">
            L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer
            avec modération.
          </p>
        </div>
      </div>
    </article>
  )
}
