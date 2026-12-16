import { Metadata } from "next"

import { listCuveeRanges } from "@lib/data/cuvees"
import CaveTemplate from "@modules/cave/templates"
import { canonicalPath } from "@lib/util/site"

export const metadata: Metadata = {
  title: "La cave | Domaine de Long-Pech",
  description:
    "Tous les vins du Domaine de Long-Pech, AOP Gaillac : rouges, rosés, blancs secs et doux, bulles. Livraison en France ou retrait au domaine.",
  alternates: { canonical: canonicalPath("/store") },
}

export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  return <CaveTemplate ranges={await listCuveeRanges(countryCode)} />
}
