import { clx } from "@modules/common/components/ui"

type SearchFormProps = {
  countryCode: string
  defaultValue?: string
  className?: string
}

/** Plain GET form so search works without JavaScript and for browser agents. */
const SearchForm = ({
  countryCode,
  defaultValue,
  className,
}: SearchFormProps) => (
  <form
    role="search"
    method="get"
    action={`/${countryCode}/search`}
    className={clx("flex items-end gap-4", className)}
    {...{
      toolname: "search_products",
      tooldescription: "Search the store's products by keyword",
    }}
  >
    <label htmlFor="search-q" className="sr-only">
      Rechercher une cuvée
    </label>
    <input
      id="search-q"
      type="search"
      name="q"
      defaultValue={defaultValue}
      placeholder="Une cuvée, un millésime…"
      className="min-w-0 flex-1 border-b border-encre bg-transparent py-3 font-display text-[1.8rem] text-encre outline-none placeholder:text-encre-2/45"
    />
    <button
      type="submit"
      className="inline-flex h-12 shrink-0 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
    >
      Rechercher
    </button>
  </form>
)

export default SearchForm
