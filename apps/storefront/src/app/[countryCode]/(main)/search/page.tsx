import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listCuveeRanges } from "@lib/data/cuvees"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import WineLine from "@modules/home/components/cuvees/wine-line"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SearchForm from "@modules/search/components/search-form"

const RESULT_LIMIT = 24

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

const getQuery = (q?: string | string[]) =>
  (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 200) ?? ""

export async function generateMetadata(props: Props): Promise<Metadata> {
  const query = getQuery((await props.searchParams).q)
  return {
    title: query
      ? `« ${query} » | Domaine de Long-Pech`
      : "Rechercher | Domaine de Long-Pech",
    robots: { index: false, follow: true },
  }
}

/** Search page: the query, then the matching cuvées as wine list lines. */
export default async function SearchPage(props: Props) {
  const { countryCode } = await props.params
  const query = getQuery((await props.searchParams).q)

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  const [{ response }, ranges] = await Promise.all([
    query
      ? listProducts({
          countryCode,
          queryParams: { q: query, limit: RESULT_LIMIT },
        })
      : Promise.resolve({ response: { products: [], count: 0 } }),
    listCuveeRanges(countryCode),
  ])
  const cuvees = new Map(
    ranges.flatMap((range) =>
      range.cuvees.map((cuvee) => [cuvee.handle, cuvee] as const)
    )
  )
  const results = response.products.flatMap((product) => {
    const cuvee = product.handle ? cuvees.get(product.handle) : undefined
    return cuvee ? [cuvee] : []
  })

  return (
    <article
      className="bg-craie bg-grain font-text text-encre"
      data-testid="search-container"
    >
      <div className="content-container pb-28 pt-12 lg:pb-40 lg:pt-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
          Rechercher
        </p>
        <h1 className="mt-5 font-display text-[2.6rem] leading-[1.04] lg:text-[3.5rem]">
          {query ? `« ${query} »` : "Trouver une cuvée."}
        </h1>
        <SearchForm
          countryCode={countryCode}
          defaultValue={query}
          className="mt-10 max-w-2xl"
        />

        {query && (
          <div className="mt-16 max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
              {results.length} cuvée{results.length > 1 ? "s" : ""}
            </p>
            {results.length === 0 ? (
              <p className="mt-6 font-display text-[1.2rem] italic text-encre-2">
                Aucune cuvée ne correspond à cette recherche.{" "}
                <LocalizedClientLink
                  href="/store"
                  className="not-italic text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
                >
                  Voir toute la cave
                </LocalizedClientLink>
              </p>
            ) : (
              <ul
                className="mt-4 border-t border-encre/80"
                data-testid="search-results"
              >
                {results.map((cuvee) => (
                  <WineLine key={cuvee.handle} cuvee={cuvee} />
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
