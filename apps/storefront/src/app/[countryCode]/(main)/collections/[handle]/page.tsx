import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listCuveeRanges } from "@lib/data/cuvees"
import CaveTemplate from "@modules/cave/templates"
import { canonicalPath } from "@lib/util/site"

type Props = {
  params: Promise<{ handle: string; countryCode: string }>
}

const findRange = async ({ handle, countryCode }: Awaited<Props["params"]>) => {
  const ranges = await listCuveeRanges(countryCode)
  return { ranges, range: ranges.find((r) => r.handle === handle) }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { range } = await findRange(await props.params)
  if (!range) {
    notFound()
  }
  return {
    title: `${range.title} | Domaine de Long-Pech`,
    description:
      range.description ??
      `${range.title} : les vins de cette gamme du Domaine de Long-Pech.`,
    alternates: { canonical: canonicalPath(`/collections/${range.handle}`) },
  }
}

export default async function CollectionPage(props: Props) {
  const params = await props.params
  const { ranges, range } = await findRange(params)
  if (!range) {
    notFound()
  }
  return <CaveTemplate ranges={ranges} current={range.handle} />
}
