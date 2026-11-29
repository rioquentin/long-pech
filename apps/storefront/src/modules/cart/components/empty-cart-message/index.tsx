import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Cart page with nothing in it. */
const EmptyCartMessage = () => {
  return (
    <article
      className="bg-craie bg-grain font-text text-encre"
      data-testid="empty-cart-message"
    >
      <div className="content-container py-28 lg:py-40">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
          Votre panier
        </p>
        <h1 className="mt-5 font-display text-[2.6rem] leading-[1.04] lg:text-[3.5rem]">
          Votre panier est vide.
        </h1>
        <p className="mt-6 max-w-[44ch] text-[16px] leading-relaxed text-encre-2">
          Treize cuvées vous attendent, du blanc perlé au rouge élevé en fût.
        </p>
        <LocalizedClientLink
          href="/store"
          className="mt-10 inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique"
        >
          Découvrir les vins
        </LocalizedClientLink>
      </div>
    </article>
  )
}

export default EmptyCartMessage
