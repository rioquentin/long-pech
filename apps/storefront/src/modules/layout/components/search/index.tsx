"use client"

import { MagnifyingGlass } from "@medusajs/icons"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react"
import type { SearchClient } from "instantsearch.js"
import {
  Configure,
  InstantSearch,
  useHits,
  useInstantSearch,
  useSearchBox,
} from "react-instantsearch"

import { listCuveeRanges, type CuveeLine } from "@lib/data/cuvees"
import useSearchSettled from "@lib/hooks/use-search-settled"
import useToggleState from "@lib/hooks/use-toggle-state"
import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import WineLine from "@modules/home/components/cuvees/wine-line"
import SearchDrawer from "./drawer"
import SearchHit, { ProductHit } from "./hit"

const HITS_PER_PAGE = 12
const DEBOUNCE_MS = 250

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
  cuvees,
}: {
  onNavigate: () => void
  /** The catalogue's cuvées by handle, to show hits as wine list lines. */
  cuvees: Map<string, CuveeLine>
}) => {
  const timer = useRef<number | undefined>(undefined)

  const queryHook = useCallback(
    (nextQuery: string, search: (value: string) => void) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => search(nextQuery), DEBOUNCE_MS)
    },
    []
  )

  const { query, refine } = useSearchBox({ queryHook })
  const { items } = useHits<ProductHit>()
  const { status, error } = useInstantSearch()
  const { isSettled } = useSearchSettled()

  const [inputValue, setInputValue] = useState(query)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const hasInput = Boolean(inputValue.trim())
  const isPending = inputValue.trim() !== query.trim()
  const hasResults = Boolean(query.trim()) && items.length > 0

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
          value={inputValue}
          onChange={(event) => {
            setInputValue(event.target.value)
            refine(event.target.value)
          }}
          placeholder="Une cuvée, un millésime…"
          autoFocus
          className="w-full border-b border-encre bg-transparent py-3 font-display text-[1.8rem] text-encre outline-none placeholder:text-encre-2/45"
          data-testid="search-input"
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {!hasInput ? (
          <Note testId="search-empty">
            Tapez le nom d&apos;une cuvée ou un millésime.
          </Note>
        ) : status === "error" ? (
          <Note testId="search-error" tone="error">
            La recherche n&apos;a pas abouti
            {error?.message ? ` : ${error.message}` : "."}
          </Note>
        ) : !isSettled ? (
          <Note testId="search-loading">Recherche…</Note>
        ) : hasResults ? (
          <ul
            className="px-8"
            onClick={closeOnLink}
            data-testid="search-results"
          >
            {items.map((hit) => {
              const cuvee = hit.handle ? cuvees.get(hit.handle) : undefined
              return cuvee ? (
                <WineLine key={hit.objectID} cuvee={cuvee} />
              ) : (
                <SearchHit
                  key={hit.objectID}
                  hit={hit}
                  onNavigate={onNavigate}
                />
              )
            })}
          </ul>
        ) : isPending || !query.trim() ? (
          <Note testId="search-loading">Recherche…</Note>
        ) : (
          <Note testId="search-no-results">
            Aucune cuvée ne correspond à « {query} ».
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
  const [cuvees, setCuvees] = useState<Map<string, CuveeLine>>(new Map())

  // The wine data of the hits, loaded once when the panel first opens.
  useEffect(() => {
    if (!isOpen || cuvees.size) {
      return
    }
    listCuveeRanges(countryCode)
      .then((ranges) =>
        setCuvees(
          new Map(
            ranges.flatMap((range) =>
              range.cuvees.map((cuvee) => [cuvee.handle, cuvee] as const)
            )
          )
        )
      )
      .catch(() => {})
  }, [isOpen, cuvees.size, countryCode])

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
        <InstantSearch
          indexName={PRODUCT_INDEX_NAME}
          searchClient={searchClient as unknown as SearchClient}
          future={{ preserveSharedStateOnUnmount: true }}
        >
          <Configure hitsPerPage={HITS_PER_PAGE} />
          <SearchPanel onNavigate={close} cuvees={cuvees} />
        </InstantSearch>
      </SearchDrawer>
    </>
  )
}

export default Search
