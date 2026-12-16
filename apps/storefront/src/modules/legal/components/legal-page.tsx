import type { ReactNode } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type LegalSectionLink = { id: string; title: string }

/**
 * Layout of the legal pages (mentions légales, CGV, confidentialité,
 * livraison): a title, the version date, an optional table of contents, then
 * the sections, in a readable column.
 */
export function LegalPage({
  title,
  intro,
  updated,
  toc,
  children,
}: {
  title: string
  intro?: ReactNode
  /** Version date, e.g. "29 novembre 2026". */
  updated: string
  toc?: LegalSectionLink[]
  children: ReactNode
}) {
  return (
    <article className="bg-craie bg-grain font-text text-encre">
      <div className="content-container grid gap-y-12 pb-28 pt-12 lg:grid-cols-12 lg:gap-x-12 lg:pb-40 lg:pt-20">
        <header className="min-w-0 lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              Informations
            </p>
            <h1 className="mt-5 hyphens-auto font-display text-[2.4rem] leading-[1.08] text-balance lg:text-[3rem]">
              {title}
            </h1>
            <p className="mt-4 text-[13px] text-encre-2">
              Version du {updated}
            </p>
            {toc && toc.length > 0 && (
              <nav aria-label="Sommaire" className="mt-10 hidden lg:block">
                <ol className="space-y-2.5 border-l border-pierre pl-5">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="text-[13.5px] text-encre-2 transition-colors hover:text-brique"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        </header>

        <div className="min-w-0 max-w-[68ch] lg:col-span-7 lg:col-start-6">
          {intro && (
            <div className="mb-12 font-display text-[1.2rem] leading-relaxed text-encre">
              {intro}
            </div>
          )}
          {children}
          <p className="mt-16 border-t border-pierre pt-6 text-[13px] text-encre-2">
            L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer
            avec modération.
          </p>
        </div>
      </div>
    </article>
  )
}

/** A titled section of a legal page, reachable by its id. */
export function LegalSection({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 border-t border-pierre py-10 first:border-t-0 first:pt-0"
    >
      <h2
        id={`${id}-title`}
        className="font-display text-[1.55rem] leading-snug"
      >
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-[15.5px] leading-relaxed text-encre-2 [&_a]:text-encre [&_a]:underline [&_a]:decoration-pierre [&_a]:underline-offset-4 hover:[&_a]:text-brique [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-encre [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  )
}

/**
 * Information the domain still has to give, shown as is so it cannot be
 * missed before launch (listed in docs/A_COMPLETER.md).
 */
export function ToComplete({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded-sm bg-brique/10 px-1.5 py-0.5 text-[0.95em] text-brique ring-1 ring-brique/30">
      À compléter : {children}
    </mark>
  )
}

/** Link to another page of the site, localised. */
export function SiteLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  return <LocalizedClientLink href={href}>{children}</LocalizedClientLink>
}
