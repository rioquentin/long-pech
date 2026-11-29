import React from "react"

import { DOMAIN_CONTACT } from "@lib/domain"
import { HttpTypes } from "@medusajs/types"

import AccountNav from "../components/account-nav"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

/**
 * Frame of the account pages: the title, the account menu on the left once
 * signed in, the page itself, then how to reach the domain.
 */
const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  const [phone] = DOMAIN_CONTACT.phones

  return (
    <article
      className="bg-craie bg-grain font-text text-encre"
      data-testid="account-page"
    >
      <div className="content-container pb-24 pt-12 lg:pb-32 lg:pt-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
          Votre compte
        </p>
        {!customer && (
          <h1 className="mt-5 font-display text-[2.6rem] leading-[1.04] lg:text-[3.5rem]">
            Bienvenue.
          </h1>
        )}

        <div
          className={
            customer
              ? "mt-10 grid gap-y-12 lg:grid-cols-12 lg:gap-x-12"
              : "mt-14"
          }
        >
          {customer && (
            <div className="lg:col-span-3">
              <div className="lg:sticky lg:top-28">
                <AccountNav customer={customer} />
              </div>
            </div>
          )}
          <div className={customer ? "lg:col-span-9" : undefined}>
            {children}
          </div>
        </div>

        <aside className="mt-24 flex flex-col gap-y-3 border-t border-pierre pt-8 lg:flex-row lg:items-baseline lg:justify-between">
          <p className="font-display text-[1.35rem]">Une question ?</p>
          <p className="text-[14.5px] text-encre-2">
            Appelez le domaine au{" "}
            <a
              href={`tel:${phone.tel}`}
              className="whitespace-nowrap text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
            >
              {phone.display}
            </a>{" "}
            ou écrivez à{" "}
            <a
              href={`mailto:${DOMAIN_CONTACT.email}`}
              className="text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
            >
              {DOMAIN_CONTACT.email}
            </a>
            .
          </p>
        </aside>
      </div>
    </article>
  )
}

export default AccountLayout
