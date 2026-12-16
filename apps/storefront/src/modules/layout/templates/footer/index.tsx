import Image from "next/image"

import { listCollections } from "@lib/data/collections"
import { DOMAIN_COMPANY, DOMAIN_CONTACT, DOMAIN_TAGLINE } from "@lib/domain"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type FooterLink = { href: string; label: string }

const DOMAIN_LINKS: FooterLink[] = [
  { href: "/domaine", label: "Le domaine" },
  { href: "/visites", label: "Visites et dégustations" },
  { href: "/contact", label: "Contact" },
]

const INFO_LINKS: FooterLink[] = [
  { href: "/livraison", label: "Livraison" },
  { href: "/cgv#retractation", label: "Retours et rétractation" },
  { href: "/cgv", label: "Conditions générales de vente" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/mentions-legales", label: "Mentions légales" },
]

const rankOf = (metadata: Record<string, unknown> | null | undefined) =>
  typeof metadata?.rank === "number" ? metadata.rank : Number.MAX_SAFE_INTEGER

function FooterColumn({
  title,
  links,
}: {
  title: string
  links: FooterLink[]
}) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-craie/50">
        {title}
      </p>
      <ul className="mt-5 space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <LocalizedClientLink
              href={link.href}
              className="text-[14.5px] text-craie/80 transition-colors hover:text-craie focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-craie"
            >
              {link.label}
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Site footer: the domain's name and signature with its address, the wine
 * ranges, the domain's pages and the legal pages, then the health warning
 * and the sale-to-minors notice required for wine in France.
 */
export default async function Footer() {
  const { collections } = await listCollections({
    fields: "id,handle,title,metadata",
  })
  const ranges = [...collections]
    .sort((a, b) => rankOf(a.metadata) - rankOf(b.metadata))
    .map((collection) => ({
      href: `/collections/${collection.handle}`,
      label: collection.title,
    }))
  const { phones } = DOMAIN_CONTACT

  return (
    <footer className="bg-encre font-text text-craie">
      <div className="content-container pb-10 pt-24 lg:pt-32">
        <div className="grid gap-y-16 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-5">
            <Image
              src="/images/hero/hirondelle-en-vol.webp"
              alt=""
              width={900}
              height={998}
              sizes="36px"
              className="w-9 -rotate-12 brightness-0 invert"
            />
            <LocalizedClientLink
              href="/"
              className="mt-6 block font-display text-[2.2rem] leading-tight transition-colors hover:text-craie/80"
            >
              {/* Non-breaking hyphen: "Long-Pech" stays on one line. */}
              {DOMAIN_CONTACT.name.replace("-", "\u2011")}
            </LocalizedClientLink>
            <p className="mt-3 max-w-[34ch] font-display text-[17px] italic text-craie/70">
              {DOMAIN_TAGLINE}
            </p>

            <address className="mt-10 text-[14.5px] not-italic leading-relaxed text-craie/70">
              {DOMAIN_CONTACT.street}
              <br />
              {DOMAIN_CONTACT.postalCode} {DOMAIN_CONTACT.city} · AOP Gaillac
              <br />
              {phones.map((phone, index) => (
                <span key={phone.tel}>
                  {index > 0 && " · "}
                  <a
                    href={`tel:${phone.tel}`}
                    className="whitespace-nowrap tabular-nums text-craie/90 underline decoration-craie/25 underline-offset-4 transition-colors hover:text-craie hover:decoration-craie"
                  >
                    {phone.display}
                  </a>
                </span>
              ))}
              <br />
              <a
                href={`mailto:${DOMAIN_CONTACT.email}`}
                className="text-craie/90 underline decoration-craie/25 underline-offset-4 transition-colors hover:text-craie hover:decoration-craie"
              >
                {DOMAIN_CONTACT.email}
              </a>
              <br />
              <a
                href={DOMAIN_CONTACT.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-craie/90 underline decoration-craie/25 underline-offset-4 transition-colors hover:text-craie hover:decoration-craie"
              >
                Instagram · @{DOMAIN_CONTACT.instagram.handle}
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </address>
          </div>

          <nav
            aria-label="Pied de page"
            className="grid gap-x-10 gap-y-12 sm:grid-cols-3 lg:col-span-7"
          >
            <FooterColumn
              title="Les vins"
              links={[{ href: "/store", label: "Toute la cave" }, ...ranges]}
            />
            <FooterColumn title="Le domaine" links={DOMAIN_LINKS} />
            <FooterColumn title="Informations" links={INFO_LINKS} />
          </nav>
        </div>

        <div className="mt-20 flex flex-col gap-y-6 border-t border-craie/15 pt-8 lg:mt-28 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-display text-[17px] italic">
              L&apos;abus d&apos;alcool est dangereux pour la santé, à consommer
              avec modération.
            </p>
            <p className="mt-1 text-[12.5px] text-craie/60">
              La vente d&apos;alcool est interdite aux mineurs.
            </p>
          </div>
          <p className="text-[12.5px] text-craie/60">
            © {new Date().getFullYear()} {DOMAIN_COMPANY} ·{" "}
            {DOMAIN_CONTACT.name}
          </p>
        </div>
      </div>
    </footer>
  )
}
