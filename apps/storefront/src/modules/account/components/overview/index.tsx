import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import AccountPageHeader from "../page-header"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const formatDate = (date: string | Date) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(date))

/** Account home: profile completion, saved addresses, recent orders. */
const Overview = ({ customer, orders }: OverviewProps) => {
  const completion = getProfileCompletion(customer)
  const addresses = customer?.addresses?.length || 0

  return (
    <div data-testid="overview-page-wrapper">
      <AccountPageHeader title="Vue d'ensemble">
        Connecté avec{" "}
        <span
          className="text-encre"
          data-testid="customer-email"
          data-value={customer?.email}
        >
          {customer?.email}
        </span>
        .
      </AccountPageHeader>
      <span
        className="sr-only"
        data-testid="welcome-message"
        data-value={customer?.first_name}
      >
        Bonjour {customer?.first_name}
      </span>

      <dl className="grid gap-px overflow-hidden border border-pierre bg-pierre sm:grid-cols-2">
        <div className="bg-craie px-6 py-6">
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
            Profil complété
          </dt>
          <dd
            className="mt-2 font-display text-[2.4rem] leading-none tabular-nums"
            data-testid="customer-profile-completion"
            data-value={completion}
          >
            {completion} %
          </dd>
          <LocalizedClientLink
            href="/account/profile"
            className="mt-4 inline-block text-[13px] text-encre-2 underline decoration-pierre underline-offset-4 hover:text-brique"
          >
            Compléter le profil
          </LocalizedClientLink>
        </div>
        <div className="bg-craie px-6 py-6">
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
            Adresses enregistrées
          </dt>
          <dd
            className="mt-2 font-display text-[2.4rem] leading-none tabular-nums"
            data-testid="addresses-count"
            data-value={addresses}
          >
            {addresses}
          </dd>
          <LocalizedClientLink
            href="/account/addresses"
            className="mt-4 inline-block text-[13px] text-encre-2 underline decoration-pierre underline-offset-4 hover:text-brique"
          >
            Gérer les adresses
          </LocalizedClientLink>
        </div>
      </dl>

      <section aria-labelledby="recent-orders" className="mt-14">
        <h2 id="recent-orders" className="font-display text-[1.6rem]">
          Dernières commandes
        </h2>
        <ul
          className="mt-5 border-t border-encre/80"
          data-testid="orders-wrapper"
        >
          {orders && orders.length > 0 ? (
            orders.slice(0, 5).map((order) => (
              <li
                key={order.id}
                className="border-b border-pierre"
                data-testid="order-wrapper"
                data-value={order.id}
              >
                <LocalizedClientLink
                  href={`/account/orders/details/${order.id}`}
                  className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-4 transition-colors hover:text-brique sm:grid-cols-[10rem_1fr_auto_auto]"
                  data-testid="open-order-button"
                >
                  <span
                    className="font-display text-[1.15rem]"
                    data-testid="order-id"
                    data-value={order.display_id}
                  >
                    Commande n° {order.display_id}
                  </span>
                  <span
                    className="text-[14px] text-encre-2"
                    data-testid="order-created-date"
                  >
                    {formatDate(order.created_at)}
                  </span>
                  <span
                    className="text-[14px] tabular-nums"
                    data-testid="order-amount"
                  >
                    {convertToLocale({
                      amount: order.total,
                      currency_code: order.currency_code,
                      locale: "fr-FR",
                    })}
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline">
                    →
                  </span>
                </LocalizedClientLink>
              </li>
            ))
          ) : (
            <li
              className="py-6 font-display text-[1.05rem] italic text-encre-2"
              data-testid="no-orders-message"
            >
              Pas encore de commande.
            </li>
          )}
        </ul>
      </section>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview
