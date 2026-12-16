import type { WineProduct } from "@lib/data/cuvees"
import {
  formatServingTemperature,
  nameWithinRange,
  WINE_COLOR_STYLES,
  wineStyleLabel,
} from "@lib/util/wine"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import WineLine from "@modules/home/components/cuvees/wine-line"

import SelectedBottle from "./selected-bottle"
import GrapeBlend from "./grape-blend"
import WinePurchase from "./purchase"
import {
  FREE_SHIPPING_FROM_BOTTLES,
  HOME_DELIVERY_DELAY,
} from "@lib/util/shipping"
import { WineSelectionProvider } from "./selection"
import SheetSection, { SheetRow } from "./sheet-section"
import VintageNotes from "./vintage-notes"

/**
 * Cuvée page, laid out as a tasting sheet: the bottle on the left (sticky on
 * desktop), the name, story and purchase block on the right, then tasting,
 * blend and serving sections, and the rest of the range as wine list lines.
 */
export default function WineProductTemplate({ wine }: { wine: WineProduct }) {
  const { product, range } = wine
  const style = WINE_COLOR_STYLES[wine.color]
  const shortName = range
    ? nameWithinRange(product.title, range.title)
    : product.title
  const latest = wine.vintages[0]?.year ?? null
  const firstVariant = product.variants?.[0]
  const initialYear = firstVariant
    ? wine.variantYears[firstVariant.id] ?? latest
    : latest
  const temperature = formatServingTemperature(
    wine.servingTemperature.min,
    wine.servingTemperature.max
  )
  const facts = [
    wineStyleLabel(wine.color, wine.mention),
    wine.appellation,
  ].filter(Boolean)

  return (
    <WineSelectionProvider initialYear={initialYear}>
      <article
        className="bg-craie bg-grain font-text text-encre"
        data-testid="product-container"
      >
        <div className="content-container grid gap-y-10 pb-20 pt-6 lg:grid-cols-12 lg:gap-x-12 lg:pb-28 lg:pt-12">
          {/* The bottle. */}
          <div className="lg:col-span-5">
            <div className="relative flex h-[38svh] items-end justify-center overflow-hidden bg-calcaire bg-grain pb-[6%] lg:sticky lg:top-24 lg:h-[calc(100svh-8rem)] lg:max-h-[760px]">
              <SelectedBottle
                color={wine.color}
                name={shortName}
                appellation={wine.appellation}
                className="h-[86%] w-auto"
              />
              <p className="absolute left-5 top-5 flex items-center gap-x-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full ring-1 ring-encre/15"
                  style={{ backgroundColor: style.swatch }}
                />
                {style.label}
              </p>
            </div>
          </div>

          {/* The sheet. On phones the purchase block comes right after the
              name, before the story: the price is on the first screen. */}
          <div className="flex flex-col lg:col-span-6 lg:col-start-7 lg:block lg:pt-6">
            <nav
              aria-label="Fil d'Ariane"
              className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2"
            >
              <LocalizedClientLink
                href="/"
                className="transition-colors hover:text-brique"
              >
                La carte
              </LocalizedClientLink>
              {range && (
                <>
                  <span aria-hidden="true" className="mx-2.5 text-pierre">
                    /
                  </span>
                  <span>{range.title}</span>
                </>
              )}
            </nav>

            <h1 className="mt-6 font-display text-[2.6rem] leading-[1.04] text-balance lg:text-[clamp(3rem,4.4vw,4.5rem)]">
              {product.title}
            </h1>
            {range?.tagline && (
              <p className="mt-3 font-display text-[17px] italic text-brique">
                {range.tagline}
              </p>
            )}
            <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-encre-2">
              {facts.join(" · ")}
            </p>
            {product.description && (
              <p className="order-2 mt-10 max-w-[48ch] font-display lg:order-none lg:mt-8 text-[1.25rem] leading-relaxed text-encre">
                {product.description}
              </p>
            )}

            <div className="order-1 mt-8 lg:order-none lg:mt-10">
              <WinePurchase
                product={product}
                variantYears={wine.variantYears}
                variantTiers={wine.variantTiers}
              />
              <p className="mt-4 text-[13px] leading-relaxed text-encre">
                Livrée chez vous en {HOME_DELIVERY_DELAY}, offerte dès{" "}
                {FREE_SHIPPING_FROM_BOTTLES} bouteilles. Ou retrait gratuit au
                domaine.{" "}
                <LocalizedClientLink
                  href="/livraison"
                  className="text-encre-2 underline decoration-pierre underline-offset-4 hover:text-brique"
                >
                  Livraison et retours
                </LocalizedClientLink>
              </p>
              <p className="mt-3 text-[12px] text-encre-2">
                L&apos;abus d&apos;alcool est dangereux pour la santé, à
                consommer avec modération. Vente interdite aux mineurs.
              </p>
            </div>

            <div className="order-3 mt-16 lg:order-none">
              <VintageNotes vintages={wine.vintages} />

              {wine.grapes.length > 0 && (
                <SheetSection
                  id="cepages"
                  title={wine.grapes.length > 1 ? "Cépages" : "Cépage"}
                >
                  <GrapeBlend grapes={wine.grapes} />
                </SheetSection>
              )}

              {(temperature || wine.pairings.length > 0) && (
                <SheetSection id="service" title="Au service">
                  <dl>
                    {temperature && (
                      <SheetRow term="Servir à">{temperature}</SheetRow>
                    )}
                    {wine.pairings.length > 0 && (
                      <SheetRow term="Avec">
                        {wine.pairings.join(", ")}
                      </SheetRow>
                    )}
                  </dl>
                </SheetSection>
              )}
            </div>
          </div>
        </div>

        {range && wine.siblings.length > 0 && (
          <section
            aria-labelledby="meme-gamme"
            className="border-t border-pierre"
          >
            <div className="content-container py-20 lg:py-24">
              <div className="grid gap-y-8 lg:grid-cols-12 lg:gap-x-12">
                <header className="lg:col-span-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brique">
                    Dans la même gamme
                  </p>
                  <h2
                    id="meme-gamme"
                    className="mt-4 font-display text-[2rem] leading-tight"
                  >
                    {range.title}
                  </h2>
                </header>
                <ul className="lg:col-span-6 lg:col-start-7">
                  {wine.siblings.map((cuvee) => (
                    <WineLine
                      key={cuvee.handle}
                      cuvee={cuvee}
                      label={nameWithinRange(cuvee.name, range.title)}
                    />
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
      </article>
    </WineSelectionProvider>
  )
}
