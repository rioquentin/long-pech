import { Metadata } from "next"
import Link from "next/link"

import MessagePage, {
  messageLinkClass,
} from "@modules/common/components/message-page"

export const metadata: Metadata = {
  title: "Page introuvable | Domaine de Long-Pech",
  robots: { index: false },
}

/** Outside a country path: no navigation bar, one link home. */
export default function NotFound() {
  return (
    <MessagePage eyebrow="Erreur 404" title="Cette page n'existe pas.">
      <p>Le lien est peut-être ancien, ou l&apos;adresse mal recopiée.</p>
      <div className="mt-8">
        <Link href="/fr" className={messageLinkClass}>
          Domaine de Long-Pech
        </Link>
      </div>
    </MessagePage>
  )
}
