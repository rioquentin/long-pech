import { DOMAIN_CONTACT } from "@lib/domain"

import { VISIT_OFFERS } from "./content"
import { VISIT_MAP } from "./map-data"
import VisitMap from "./visit-map"

const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${DOMAIN_CONTACT.coordinates.lat},${DOMAIN_CONTACT.coordinates.lon}`

/**
 * Home "venir au domaine" section: where the domain is (access map with real
 * road distances from Albi, Montauban and Toulouse), how to reach it, and
 * what to do there (tasting, order pickup).
 */
export default function Visit() {
  const byTime = [...VISIT_MAP.cities].sort((a, b) => a.minutes - b.minutes)
  const { phones } = DOMAIN_CONTACT

  return (
    <section
      id="venir"
      aria-labelledby="venir-title"
      className="relative bg-calcaire bg-grain font-text text-encre"
    >
      <div className="content-container py-28 lg:py-44">
        <div className="grid gap-y-16 lg:grid-cols-12 lg:items-center lg:gap-x-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              Venir au domaine
            </p>
            <h2
              id="venir-title"
              className="mt-5 font-display text-[2.2rem] leading-[1.08] text-balance lg:text-[clamp(2.6rem,3.6vw,3.75rem)]"
            >
              Entre Albi, Montauban et Toulouse.
            </h2>
            <p className="mt-6 max-w-[42ch] text-base leading-relaxed text-encre-2 lg:text-lg">
              Le domaine est sur la colline de Long-Pech, rive droite du Tarn,
              entre Lisle-sur-Tarn et Gaillac.
            </p>

            <dl className="mt-10 max-w-md divide-y divide-pierre border-y border-pierre">
              {byTime.map((city) => (
                <div
                  key={city.name}
                  className="flex items-baseline justify-between py-3"
                >
                  <dt className="font-display text-[1.2rem]">
                    Depuis {city.name}
                  </dt>
                  <dd className="text-[14px] tabular-nums text-encre-2">
                    {city.km} km · {city.minutes} min
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[12px] text-encre-2">
              Par la route, en voiture.
            </p>

            <address className="mt-10 not-italic">
              <p className="font-display text-[1.2rem]">
                {DOMAIN_CONTACT.name}
              </p>
              <p className="mt-1 text-[15px] leading-relaxed text-encre-2">
                {DOMAIN_CONTACT.street}
                <br />
                {DOMAIN_CONTACT.postalCode} {DOMAIN_CONTACT.city}
              </p>
              <p className="mt-3 text-[15px] text-encre-2">
                {phones.map((phone, index) => (
                  <span key={phone.tel}>
                    {index > 0 && " · "}
                    <a
                      href={`tel:${phone.tel}`}
                      className="whitespace-nowrap tabular-nums text-encre underline decoration-pierre underline-offset-4 transition-colors hover:text-brique hover:decoration-brique"
                    >
                      {phone.display}
                    </a>
                  </span>
                ))}
                <br />
                <a
                  href={`mailto:${DOMAIN_CONTACT.email}`}
                  className="text-encre underline decoration-pierre underline-offset-4 transition-colors hover:text-brique hover:decoration-brique"
                >
                  {DOMAIN_CONTACT.email}
                </a>
              </p>
            </address>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={routeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
              >
                Itinéraire
              </a>
              <a
                href={`tel:${phones[0].tel}`}
                className="inline-flex h-12 items-center border border-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-encre transition-colors hover:border-brique hover:text-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
              >
                Appeler
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <VisitMap />
          </div>
        </div>

        <ul className="mt-24 grid gap-x-16 gap-y-12 border-t border-encre pt-10 lg:mt-32 lg:grid-cols-2">
          {VISIT_OFFERS.map((offer) => (
            <li key={offer.title}>
              <h3 className="font-display text-[1.75rem] leading-tight">
                {offer.title}
              </h3>
              <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-encre-2">
                {offer.text}
              </p>
              <p className="mt-3 font-display text-[15px] italic text-brique">
                {offer.note}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
