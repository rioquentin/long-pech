import { Metadata } from "next"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import MessagePage, {
  messageLinkClass,
  messageSecondaryLinkClass,
} from "@modules/common/components/message-page"

export const metadata: Metadata = {
  title: "Page introuvable | Domaine de Long-Pech",
  robots: { index: false },
}

export default function NotFound() {
  return (
    <MessagePage eyebrow="Erreur 404" title="Cette page n'existe pas.">
      <p>
        Le lien est peut-être ancien, ou l&apos;adresse mal recopiée. Les vins, eux,
        sont toujours là.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <LocalizedClientLink href="/store" className={messageLinkClass}>
          La cave
        </LocalizedClientLink>
        <LocalizedClientLink href="/" className={messageSecondaryLinkClass}>
          Accueil
        </LocalizedClientLink>
      </div>
    </MessagePage>
  )
}
