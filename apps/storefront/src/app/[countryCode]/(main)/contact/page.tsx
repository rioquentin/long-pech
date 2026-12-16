import { Metadata } from "next"

import { DOMAIN_CONTACT } from "@lib/domain"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ToComplete } from "@modules/legal/components/legal-page"
import { canonicalPath } from "@lib/util/site"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Contact | Domaine de Long-Pech",
  description:
    "Joindre le Domaine de Long-Pech à Lisle-sur-Tarn : téléphone, e-mail, adresse. Une question sur une commande, une visite ou un retrait au domaine.",
  alternates: { canonical: canonicalPath("/contact") },
}

const { street, postalCode, city, phones, email, coordinates } = DOMAIN_CONTACT
const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${coordinates.lat},${coordinates.lon}`

const TOPICS = [
  {
    title: "Une commande",
    text: "Indiquez votre numéro de commande : il figure dans l'e-mail de confirmation et dans votre compte.",
    link: { href: "/account/orders", label: "Vos commandes" },
  },
  {
    title: "Une visite, une dégustation",
    text: "Pour venir au caveau ou réserver le Pass Vigneron, le plus simple est de demander une date.",
    link: { href: "/visites", label: "Demander une date" },
  },
  {
    title: "Un retrait au domaine",
    text: "Le domaine vous écrit quand votre commande est prête. Appelez avant de passer pour convenir de l'heure.",
    link: { href: "/livraison", label: "La livraison" },
  },
]

export default function ContactPage() {
  return (
    <div className="bg-craie bg-grain font-text text-encre">
      <div className="content-container pb-24 pt-12 lg:pb-36 lg:pt-20">
        <header className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
            Contact
          </p>
          <h1 className="mt-5 font-display text-[2.4rem] leading-[1.05] text-balance lg:text-[clamp(2.8rem,4vw,4.25rem)]">
            Un coup de fil suffit.
          </h1>
          <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-encre-2 lg:text-lg">
            Le domaine répond lui-même, par téléphone ou par e-mail. Pour une
            question, un conseil sur un vin ou une commande en nombre.
          </p>
        </header>

        <div className="mt-14 grid gap-12 border-t-2 border-encre pt-10 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-encre-2">
              Téléphone
            </h2>
            <ul className="mt-4 space-y-2">
              {phones.map((phone) => (
                <li key={phone.tel}>
                  <a
                    href={`tel:${phone.tel}`}
                    className="font-display text-[1.9rem] leading-tight underline-offset-4 hover:text-brique hover:underline"
                  >
                    {phone.display}
                  </a>
                  <span className="ml-3 text-[13px] text-encre-2">
                    {phone.label}
                  </span>
                </li>
              ))}
            </ul>

            <h2 className="mt-10 text-[11px] font-semibold uppercase tracking-[0.22em] text-encre-2">
              E-mail
            </h2>
            <a
              href={`mailto:${email}`}
              className="mt-4 inline-block break-all font-display text-[1.5rem] leading-tight underline-offset-4 hover:text-brique hover:underline"
            >
              {email}
            </a>

            <h2 className="mt-10 text-[11px] font-semibold uppercase tracking-[0.22em] text-encre-2">
              Instagram
            </h2>
            <a
              href={DOMAIN_CONTACT.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block font-display text-[1.5rem] leading-tight underline-offset-4 hover:text-brique hover:underline"
            >
              @{DOMAIN_CONTACT.instagram.handle}
              <span className="sr-only"> (nouvel onglet)</span>
            </a>

            <h2 className="mt-10 text-[11px] font-semibold uppercase tracking-[0.22em] text-encre-2">
              Adresse
            </h2>
            <address className="mt-4 not-italic leading-relaxed">
              {DOMAIN_CONTACT.name}
              <br />
              {street}
              <br />
              {postalCode} {city}
            </address>
            <a
              href={routeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
            >
              Itinéraire
            </a>

            <h2 className="mt-10 text-[11px] font-semibold uppercase tracking-[0.22em] text-encre-2">
              Horaires
            </h2>
            <div className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-encre-2">
              <ToComplete>horaires d&apos;ouverture du caveau</ToComplete>
              <p className="mt-3">Appelez avant de venir.</p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-[1.9rem] leading-tight">
              Vous écrivez pour…
            </h2>
            <ul className="mt-6">
              {TOPICS.map((topic) => (
                <li
                  key={topic.title}
                  className="border-b border-pierre/80 py-6 first:pt-0 last:border-b-0"
                >
                  <h3 className="font-display text-[1.35rem] leading-tight">
                    {topic.title}
                  </h3>
                  <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-encre-2">
                    {topic.text}
                  </p>
                  <LocalizedClientLink
                    href={topic.link.href}
                    className="mt-3 inline-block text-[11px] font-semibold uppercase tracking-[0.16em] text-brique hover:text-encre"
                  >
                    {topic.link.label} →
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-16 border-t border-pierre pt-8 text-[12px] text-encre-2">
          L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer
          avec modération.
        </p>
      </div>
    </div>
  )
}
