"use client"

import { MagnifyingGlass } from "@medusajs/icons"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react"

import { listCuveeRanges, type CuveeRange } from "@lib/data/cuvees"
import useToggleState from "@lib/hooks/use-toggle-state"
import { searchCuvees } from "@lib/util/search-cuvees"
import WineLine from "@modules/home/components/cuvees/wine-line"
import SearchDrawer from "./drawer"

/** A message in the results area (hint, loading, nothing found, error). */
const Note = ({
  children,
  testId,
  tone = "muted",
}: {
  children: ReactNode
  testId: string
  tone?: "muted" | "error"
}) => (
  <p
    className={`px-8 py-6 font-display text-[1.05rem] italic ${
      tone === "error" ? "text-brique" : "text-encre-2"
    }`}
    data-testid={testId}
  >
    {children}
  </p>
)

const SearchPanel = ({
  onNavigate,
  ranges,
}: {
  onNavigate: () => void
  /** The catalogue, loaded when the panel first opens; null until then. */
  ranges: CuveeRange[] | null
}) => {
  const [query, setQuery] = useState("")
  const results = useMemo(
    () => (ranges ? searchCuvees(ranges, query) : []),
    [ranges, query]
  )
  const hasInput = Boolean(query.trim())

  // Close the panel when a result is followed.
  const closeOnLink = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      onNavigate()
    }
  }

  return (
    <>
      <div className="px-8 pb-6">
        <label htmlFor="search-drawer-input" className="sr-only">
          Rechercher une cuvée
        </label>
        <input
          id="search-drawer-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Une cuvée, un cépage, rosé…"
          autoFocus
          className="w-full border-b border-encre bg-transparent py-3 font-display text-[1.8rem] text-encre outline-none placeholder:text-encre-2/45"
          data-testid="search-input"
        />
      </div>

      <div className="flex-1 overflow-y-auto" aria-live="polite">
        {!hasInput ? (
          <Note testId="search-empty">
            Le nom d&apos;une cuvée, un cépage (braucol, mauzac…), une couleur
            ou un millésime.
          </Note>
        ) : !ranges ? (
          <Note testId="search-loading">Recherche…</Note>
        ) : results.length ? (
          <ul
            className="px-8"
            onClick={closeOnLink}
            data-testid="search-results"
          >
            {results.map((cuvee) => (
              <WineLine key={cuvee.handle} cuvee={cuvee} />
            ))}
          </ul>
        ) : (
          <Note testId="search-no-results">
            Aucune cuvée ne correspond à « {query.trim()} ».
          </Note>
        )}
      </div>
    </>
  )
}

/** With a `label`, the trigger is text instead of the magnifying glass icon. */
const Search = ({ label }: { label?: string } = {}) => {
  const { state: isOpen, open, close } = useToggleState()
  const { countryCode } = useParams<{ countryCode: string }>()
  const [ranges, setRanges] = useState<CuveeRange[] | null>(null)

  // The catalogue, loaded once when the panel first opens.
  useEffect(() => {
    if (!isOpen || ranges) {
      return
    }
    listCuveeRanges(countryCode)
      .then(setRanges)
      .catch(() => setRanges([]))
  }, [isOpen, ranges, countryCode])

  return (
    <>
      {/* A real link so search works without JavaScript; with JS it opens the drawer instead. */}
      <Link
        href={`/${countryCode}/search`}
        onClick={(event) => {
          event.preventDefault()
          open()
        }}
        aria-label={label ? undefined : "Rechercher"}
        className={
          label
            ? "text-[11px] font-semibold uppercase tracking-[0.18em] text-encre-2 transition-colors hover:text-encre focus-visible:text-encre focus-visible:outline-none"
            : "flex items-center hover:text-ui-fg-base"
        }
        data-testid="nav-search-button"
      >
        {label ?? <MagnifyingGlass />}
      </Link>

      <SearchDrawer isOpen={isOpen} close={close}>
        <SearchPanel onNavigate={close} ranges={ranges} />
      </SearchDrawer>
    </>
  )
}

export default Search
