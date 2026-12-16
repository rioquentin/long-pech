import type { ReactNode } from "react"

/**
 * A page that only says one thing: not found, an error, a request to answer.
 * Same type and colours as the rest of the site.
 */
export default function MessagePage({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children: ReactNode
}) {
  return (
    <div className="bg-craie bg-grain font-text text-encre">
      <div className="content-container flex min-h-[60vh] flex-col justify-center py-24">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-3xl font-display text-[2.4rem] leading-[1.05] text-balance lg:text-[clamp(2.8rem,4vw,4.25rem)]">
          {title}
        </h1>
        <div className="mt-6 max-w-[52ch] text-base leading-relaxed text-encre-2 lg:text-lg">
          {children}
        </div>
      </div>
    </div>
  )
}

/** Ink button-link used by message pages. */
export const messageLinkClass =
  "inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"

/** Outlined button-link used by message pages. */
export const messageSecondaryLinkClass =
  "inline-flex h-12 items-center border border-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-encre transition-colors hover:border-brique hover:text-brique"
