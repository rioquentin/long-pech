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
    <MessagePage eyebrow="Erreur 404" title="Ce panier n'existe plus.">
      <p>
        Il a peut-être expiré. Vos vins vous attendent : il suffit de les
        remettre dans un nouveau panier.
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
