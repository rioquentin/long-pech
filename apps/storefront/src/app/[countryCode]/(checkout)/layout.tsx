import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * The checkout stands apart from the shop: a quiet bar with the way back to
 * the cart, the domain's name and a word on secure payment.
 */
export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-screen w-full bg-craie bg-grain font-text text-encre">
      <header className="border-b border-encre/80">
        <nav className="content-container flex h-16 items-center justify-between gap-4">
          <LocalizedClientLink
            href="/cart"
            className="flex-1 basis-0 text-[12px] font-semibold uppercase tracking-[0.16em] text-encre-2 transition-colors hover:text-brique"
            data-testid="back-to-cart-link"
          >
            ← <span className="hidden sm:inline">Retour au </span>panier
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="whitespace-nowrap text-center font-display text-[1.1rem] leading-none sm:text-[1.45rem]"
            data-testid="store-link"
          >
            Domaine de Long-Pech
          </LocalizedClientLink>
          <span className="flex-1 basis-0 text-right text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
            <span className="hidden sm:inline">Paiement </span>sécurisé
          </span>
        </nav>
      </header>
      <div className="relative" data-testid="checkout-container">
        {children}
      </div>
      <footer className="content-container pb-10 pt-4 text-center text-[12px] text-encre-2">
        L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer avec
        modération. Vente interdite aux mineurs.
      </footer>
    </div>
  )
}
