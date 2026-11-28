import type { ReactNode } from "react"

/** One section of the tasting sheet: a small-caps heading, then its content. */
export default function SheetSection({
  id,
  title,
  aside,
  children,
}: {
  id: string
  title: string
  /** Shown after the title, e.g. the vintage. */
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="border-t border-pierre py-10">
      <h2
        id={id}
        className="flex items-baseline gap-x-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-brique"
      >
        {title}
        {aside && (
          <span className="font-display text-[15px] normal-case italic tracking-normal text-encre-2">
            {aside}
          </span>
        )}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

/** A term and its description in a sheet section, label column on the left. */
export function SheetRow({
  term,
  children,
}: {
  term: string
  children: ReactNode
}) {
  return (
    <div className="grid gap-y-1 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-x-6">
      <dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-encre-2 sm:pt-[0.35em]">
        {term}
      </dt>
      <dd className="font-display text-[17px] leading-relaxed text-encre">
        {children}
      </dd>
    </div>
  )
}
