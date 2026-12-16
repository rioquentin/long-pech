import { Metadata } from "next"

import { DOMAIN_CONTACT } from "@lib/domain"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ToComplete } from "@modules/legal/components/legal-page"
import { VISIT_MAP } from "@modules/home/components/visit/map-data"
import VisitBooking from "@modules/visits/components/visit-booking"
import { VISIT_PRACTICAL_MISSING } from "@modules/visits/content"
import { canonicalPath } from "@lib/util/site"

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: `Visites et dégustations | ${DOMAIN_CONTACT.name}`,
  description:
    "Dégustation au caveau, Pass Vigneron, visites de groupe de 6 à 20 personnes : venez découvrir le Domaine de Long-Pech à Lisle-sur-Tarn, dans le vignoble de Gaillac.",
  alternates: { canonical: canonicalPath("/visites") },
}

const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${DOMAIN_CONTACT.coordinates.lat},${DOMAIN_CONTACT.coordinates.lon}`

export default function VisitesPage() {
  return (
    <article className="bg-craie bg-grain font-text text-encre">
      <div className="content-container pb-28 pt-12 lg:pb-40 lg:pt-20">
        <header className="grid gap-y-6 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              Visites et dégustations
            </p>
            <h1 className="mt-5 font-display text-[2.6rem] leading-[1.04] text-balance lg:text-[clamp(3.2rem,5vw,5rem)]">
              La colline se visite.
            </h1>
          </div>
          <p className="max-w-[40ch] font-display text-[1.25rem] leading-relaxed text-encre-2 lg:col-span-4 lg:col-start-9">
            On vous montre les vignes, le chai, puis les vins. Choisissez la
            formule, le domaine confirme la date.
          </p>
        </header>

        <div className="mt-16 lg:mt-24">
          <VisitBooking />
        </div>

        <div className="mt-28 grid gap-y-14 border-t border-encre pt-12 lg:mt-36 lg:grid-cols-12 lg:gap-x-12">
          <section aria-labelledby="a-savoir-title" className="lg:col-span-5">
            <h2
              id="a-savoir-title"
              className="font-display text-[1.75rem] leading-tight"
            >
              À savoir
            </h2>
            <ul className="mt-6 space-y-3 text-[14.5px]">
              {VISIT_PRACTICAL_MISSING.map((item) => (
                <li key={item}>
                  <ToComplete>{item}</ToComplete>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="venir-visites-title"
            className="lg:col-span-6 lg:col-start-7"
          >
            <h2
              id="venir-visites-title"
              className="font-display text-[1.75rem] leading-tight"
            >
              Venir au domaine
            </h2>
            <address className="mt-6 text-[15px] not-italic leading-relaxed text-encre-2">
              {DOMAIN_CONTACT.name}
              <br />
              {DOMAIN_CONTACT.street}, {DOMAIN_CONTACT.postalCode}{" "}
              {DOMAIN_CONTACT.city}
            </address>
            <p className="mt-3 text-[15px] text-encre-2">
              {[...VISIT_MAP.cities]
                .sort((a, b) => a.minutes - b.minutes)
                .map((city) => `${city.name} à ${city.minutes} min`)
                .join(", ")}{" "}
              par la route.{" "}
              <LocalizedClientLink
                href="/#venir"
                className="text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
              >
                Voir la carte
              </LocalizedClientLink>
            </p>
            <a
              href={routeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique"
            >
              Itinéraire
            </a>
          </section>
        </div>

        <p className="mt-20 text-[12px] text-encre-2">
          L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer
          avec modération.
        </p>
      </div>
    </article>
  )
}
