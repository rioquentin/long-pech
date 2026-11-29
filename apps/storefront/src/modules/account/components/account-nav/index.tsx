"use client"

import { useParams, usePathname } from "next/navigation"

import { signout } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/account", label: "Vue d'ensemble", testId: "overview-link" },
  { href: "/account/profile", label: "Profil", testId: "profile-link" },
  { href: "/account/addresses", label: "Adresses", testId: "addresses-link" },
  { href: "/account/orders", label: "Commandes", testId: "orders-link" },
] as const

/** The account menu: overview, profile, addresses, orders, sign out. */
const AccountNav = ({
  customer,
}: {
  customer: HttpTypes.StoreCustomer | null
}) => {
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }
  const current = route.split(`/${countryCode}`)[1] || "/"

  return (
    <nav aria-label="Compte" data-testid="account-nav">
      {customer?.first_name && (
        <p className="font-display text-[1.6rem] leading-tight">
          Bonjour {customer.first_name}
        </p>
      )}
      <ul className="mt-6 border-t border-encre/80">
        {LINKS.map((link) => {
          const active =
            current === link.href ||
            (link.href !== "/account" && current.startsWith(link.href))
          return (
            <li key={link.href} className="border-b border-pierre">
              <LocalizedClientLink
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between py-3.5 text-[14.5px] transition-colors",
                  active ? "text-encre" : "text-encre-2 hover:text-brique"
                )}
                data-testid={link.testId}
              >
                <span
                  className={cn(
                    "border-b",
                    active ? "border-brique" : "border-transparent"
                  )}
                >
                  {link.label}
                </span>
                <span aria-hidden="true">→</span>
              </LocalizedClientLink>
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        onClick={() => signout(countryCode)}
        className="mt-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-encre-2 transition-colors hover:text-brique"
        data-testid="logout-button"
      >
        Se déconnecter
      </button>
    </nav>
  )
}

export default AccountNav
