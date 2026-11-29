import LocalizedClientLink from "@modules/common/components/localized-client-link"

import { FAMILY_REGISTER } from "./content"
import RegisterRule from "./register-rule"

/**
 * The family register, from Victor Maurel in 1930 to Sandra today, with a
 * link to the cuvée an entry is about when it is in the catalogue. Used on
 * the home page and on the domain page.
 */
export default function FamilyRegister({
  cuveeHandles,
}: {
  /** Handles of the cuvées in the catalogue. */
  cuveeHandles: Set<string>
}) {
  return (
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
            {entry.cuvee && cuveeHandles.has(entry.cuvee) && (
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
  )
}
