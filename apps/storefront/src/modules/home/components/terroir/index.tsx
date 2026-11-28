import { TERROIR_MAP } from "./contours"
import TerroirMap from "./terroir-map"

const { domain, minElevation } = TERROIR_MAP
const DROP_TO_VALLEY = domain.elevation - minElevation

// PROVISIONAL copy. Only facts measured from IGN data are stated (altitudes,
// drop); soils, grape varieties and vineyard area are still to come from the
// domain.
const TERROIR_CONTENT = {
  eyebrow: "Le terroir",
  title: "Une longue colline au-dessus du Tarn.",
  lede: `Le domaine est posé sur la crête du Long Pech, à ${domain.elevation} mètres. De là, le coteau descend en pente douce jusqu'à la vallée du Tarn, ${DROP_TO_VALLEY} mètres plus bas.`,
  facts: [
    { value: `${domain.elevation} m`, label: "Altitude du domaine" },
    { value: `${DROP_TO_VALLEY} m`, label: "De dénivelé jusqu'au Tarn" },
    { value: "AOP", label: "Gaillac" },
  ],
  domainLabel: `Le domaine · ${domain.elevation} m`,
  valleyLabel: "Vallée du Tarn",
}

/**
 * Home "terroir" section: the hillside as a contour map drawn from real
 * elevation data, with the domain on the crest.
 */
export default function Terroir() {
  const content = TERROIR_CONTENT

  return (
    <section
      aria-labelledby="terroir-title"
      className="relative bg-calcaire bg-grain font-text text-encre"
    >
      <div className="content-container grid gap-y-14 py-24 lg:grid-cols-12 lg:items-center lg:gap-x-12 lg:py-36">
        <div className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
            {content.eyebrow}
          </p>
          <h2
            id="terroir-title"
            className="mt-5 font-display text-[2.2rem] leading-[1.08] text-balance lg:text-[clamp(2.6rem,3.6vw,3.75rem)]"
          >
            {content.title}
          </h2>
          <p className="mt-6 max-w-[38ch] text-base leading-relaxed text-encre-2 lg:text-lg">
            {content.lede}
          </p>
          <dl className="mt-10 grid grid-cols-3 gap-x-6 border-t border-pierre pt-6">
            {content.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="sr-only">{fact.label}</dt>
                <dd className="font-display text-[1.9rem] leading-none">
                  {fact.value}
                </dd>
                <dd className="mt-2 text-[11px] font-semibold uppercase leading-snug tracking-[0.16em] text-encre-2">
                  {fact.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <TerroirMap
            domainLabel={content.domainLabel}
            valleyLabel={content.valleyLabel}
          />
        </div>
      </div>
    </section>
  )
}
