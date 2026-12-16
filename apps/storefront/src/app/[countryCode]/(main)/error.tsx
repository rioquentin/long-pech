"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import MessagePage, {
  messageLinkClass,
  messageSecondaryLinkClass,
} from "@modules/common/components/message-page"
import { DOMAIN_CONTACT } from "@lib/domain"

/** Something failed while showing the page (the shop's server, usually). */
export default function Error({ reset }: { reset: () => void }) {
  return (
    <MessagePage eyebrow="Un incident" title="La page n'a pas pu s'afficher.">
      <p>
        Réessayez dans un instant. Si le problème continue, appelez le domaine
        au {DOMAIN_CONTACT.phones[0].display}.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <button type="button" onClick={reset} className={messageLinkClass}>
          Réessayer
        </button>
        <LocalizedClientLink href="/" className={messageSecondaryLinkClass}>
          Accueil
        </LocalizedClientLink>
      </div>
    </MessagePage>
  )
}
