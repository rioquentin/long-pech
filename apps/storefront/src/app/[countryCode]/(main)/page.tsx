import { Metadata } from "next"

import Cuvees from "@modules/home/components/cuvees"
import Family from "@modules/home/components/family"
import Grapes from "@modules/home/components/grapes"
import Visit from "@modules/home/components/visit"
import Hero from "@modules/home/components/hero"
import Terroir from "@modules/home/components/terroir"
import { getRegion, listRegions } from "@lib/data/regions"
import { DOMAIN_CONTACT } from "@lib/domain"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])

  return {
    title: "Domaine de Long-Pech · Vins AOP Gaillac à Lisle-sur-Tarn",
    description:
      "Une vigneronne, une longue colline, tous les gaillacs. Les vins du Domaine de Long-Pech en direct : rouges, blancs, rosés et bulles, livrés en France ou à retirer au domaine.",
    alternates: {
      canonical: `${origin}/${countryCode}`,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `fr-${code.toUpperCase()}`,
            `${origin}/${code}`,
          ])
        ),
        "x-default": origin,
      },
    },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const homeUrl = `${origin}/${countryCode}`
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      sameAs: [DOMAIN_CONTACT.instagram.url],
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <Hero />
      {/* The wines first, right under the hero; the domain's story follows. */}
      <Cuvees countryCode={countryCode} />
      <Terroir />
      <Grapes countryCode={countryCode} />
      <Family countryCode={countryCode} />
      <Visit />
    </>
  )
}
