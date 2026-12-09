import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Badge,
  Button,
  Container,
  Heading,
  Input,
  StatusBadge,
  Text,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import type {
  AdminPreparationOrder,
  PreparationPayment,
} from "../../../api/admin/preparation/types"
import { preparationApi } from "../../lib/preparation-api"

const QUERY_KEY = ["preparation"]

const PAYMENT_LABELS: Record<
  PreparationPayment,
  { label: string; color: "green" | "orange" | "red" }
> = {
  paid: { label: "Payée", color: "green" },
  authorized: { label: "Paiement autorisé, à encaisser", color: "orange" },
  not_paid: { label: "Non payée", color: "red" },
}

const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso))

const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount)

const plural = (count: number, word: string) =>
  `${count} ${word}${count > 1 ? "s" : ""}`

/** "1 carton de 12 + 1 carton de 6" */
const formatCartons = (order: AdminPreparationOrder) =>
  order.cartons
    .map(({ bottles, count }) => `${plural(count, "carton")} de ${bottles}`)
    .join(" + ")

/** The wines, the cartons and the customer of one order. */
function OrderCard({
  order,
  children,
}: {
  order: AdminPreparationOrder
  children?: React.ReactNode
}) {
  const payment = PAYMENT_LABELS[order.payment]

  return (
    <Container className="divide-y p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <Heading level="h2">Commande n° {order.display_id}</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {formatDateTime(order.created_at)} ·{" "}
            {formatMoney(order.total, order.currency_code)}
          </Text>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge color={order.method === "pickup" ? "purple" : "blue"}>
            {order.method === "pickup"
              ? "Retrait au domaine"
              : "Livraison à domicile"}
          </Badge>
          <StatusBadge color={payment.color}>{payment.label}</StatusBadge>
          <a
            href={`/app/orders/${order.id}`}
            className="txt-small text-ui-fg-interactive"
          >
            Voir la commande
          </a>
        </div>
      </div>

      <div className="grid gap-6 px-6 py-4 md:grid-cols-2">
        <div>
          <ul className="flex flex-col gap-1">
            {order.items.map((item) => (
              <li key={item.id}>
                <Text size="base">
                  <span className="font-medium">{item.quantity} ×</span>{" "}
                  {item.product_title}
                  {item.variant_title && (
                    <span className="text-ui-fg-subtle">
                      {" "}
                      · {item.variant_title}
                    </span>
                  )}
                </Text>
              </li>
            ))}
          </ul>
          <Text size="small" className="mt-3 text-ui-fg-subtle">
            {plural(order.bottles, "bouteille")}
            {order.method === "home" && order.cartons.length > 0
              ? ` · ${formatCartons(order)}`
              : ""}
          </Text>
        </div>
        <div className="flex flex-col">
          <Text size="base" weight="plus">
            {order.customer.name || order.customer.email}
          </Text>
          {order.customer.phone && (
            <a
              href={`tel:${order.customer.phone}`}
              className="txt-small text-ui-fg-interactive"
            >
              {order.customer.phone}
            </a>
          )}
          <a
            href={`mailto:${order.customer.email}`}
            className="txt-small text-ui-fg-interactive"
          >
            {order.customer.email}
          </a>
          {order.address && (
            <Text size="small" className="mt-2 text-ui-fg-subtle">
              {order.address.company && (
                <>
                  {order.address.company}
                  <br />
                </>
              )}
              {order.address.address_1}
              {order.address.address_2 ? `, ${order.address.address_2}` : ""}
              <br />
              {order.address.postal_code} {order.address.city}
            </Text>
          )}
        </div>
      </div>

      {children && <div className="px-6 py-4">{children}</div>}
    </Container>
  )
}

/** Home delivery: optional tracking number, then "Expédiée". */
function ShipForm({
  order,
  onShip,
  pending,
}: {
  order: AdminPreparationOrder
  onShip: (trackingNumber: string) => void
  pending: boolean
}) {
  const [trackingNumber, setTrackingNumber] = useState("")

  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        onShip(trackingNumber.trim())
      }}
    >
      <label className="flex flex-col gap-1">
        <Text size="small" className="text-ui-fg-subtle">
          Numéro de suivi (facultatif)
        </Text>
        <Input
          size="small"
          value={trackingNumber}
          onChange={(event) => setTrackingNumber(event.target.value)}
          aria-label={`Numéro de suivi de la commande n° ${order.display_id}`}
        />
      </label>
      <Button type="submit" size="small" isLoading={pending}>
        Expédiée
      </Button>
    </form>
  )
}

function Section({
  title,
  hint,
  count,
  children,
}: {
  title: string
  hint: string
  count: number
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <Heading level="h2" className="flex items-center gap-2">
          {title}
          <Badge size="2xsmall">{count}</Badge>
        </Heading>
        <Text size="small" className="text-ui-fg-subtle">
          {hint}
        </Text>
      </div>
      {children}
    </section>
  )
}

/**
 * What the domain has to do with its orders: prepare them (oldest first, with
 * the bottles and cartons), hand them to the carrier or keep them for pickup,
 * then note the pickup.
 */
const PreparationPage = () => {
  const queryClient = useQueryClient()
  const { data, isLoading, error } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: preparationApi.list,
  })

  const action = useMutation({
    mutationFn: ({
      order,
      run,
    }: {
      order: AdminPreparationOrder
      run: () => Promise<unknown>
      done: string
    }) => run().then(() => order),
    onSuccess: (order, { done }) => {
      toast.success(`Commande n° ${order.display_id} : ${done}.`)
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
    },
    onError: (err: Error) => toast.error(err.message),
  })
  const pendingId = action.isPending ? action.variables?.order.id : null

  const orders = data?.orders ?? []
  const toPrepare = orders.filter((o) => o.stage === "to_prepare")
  const awaitingPickup = orders.filter((o) => o.stage === "awaiting_pickup")
  const done = orders.filter((o) => o.stage === "done").reverse()

  return (
    <div className="flex flex-col gap-8">
      <Container className="flex items-center justify-between gap-6 px-6 py-4">
        <div>
          <Heading level="h1">À préparer</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Les commandes du site, de la plus ancienne à la plus récente.
            Préparez les bouteilles, puis indiquez qu&apos;elles sont parties ou
            qu&apos;elles attendent au domaine : le client voit le suivi dans
            son compte.
          </Text>
        </div>
        {toPrepare.length > 0 && (
          <StatusBadge color="orange" className="shrink-0 whitespace-nowrap">
            {plural(toPrepare.length, "commande")} à préparer
          </StatusBadge>
        )}
      </Container>

      {isLoading && <Text className="text-ui-fg-subtle">Chargement…</Text>}
      {error && (
        <Text className="text-ui-fg-error">{(error as Error).message}</Text>
      )}

      {!isLoading && !error && (
        <>
          <Section
            title="À préparer"
            hint="Commandes reçues, pas encore préparées."
            count={toPrepare.length}
          >
            {toPrepare.length === 0 && (
              <Text className="text-ui-fg-subtle">
                Rien à préparer pour l&apos;instant.
              </Text>
            )}
            {toPrepare.map((order) => (
              <OrderCard key={order.id} order={order}>
                {order.method === "home" ? (
                  <ShipForm
                    order={order}
                    pending={pendingId === order.id}
                    onShip={(trackingNumber) =>
                      action.mutate({
                        order,
                        run: () =>
                          preparationApi.ship(order.id, trackingNumber),
                        done: "expédiée",
                      })
                    }
                  />
                ) : (
                  <Button
                    size="small"
                    isLoading={pendingId === order.id}
                    onClick={() =>
                      action.mutate({
                        order,
                        run: () => preparationApi.ready(order.id),
                        done: "prête au retrait",
                      })
                    }
                  >
                    Prête au retrait
                  </Button>
                )}
              </OrderCard>
            ))}
          </Section>

          <Section
            title="Au domaine, en attente de retrait"
            hint="Préparées, le client doit passer les chercher."
            count={awaitingPickup.length}
          >
            {awaitingPickup.length === 0 && (
              <Text className="text-ui-fg-subtle">
                Aucune commande n&apos;attend au domaine.
              </Text>
            )}
            {awaitingPickup.map((order) => (
              <OrderCard key={order.id} order={order}>
                <Button
                  size="small"
                  variant="secondary"
                  isLoading={pendingId === order.id}
                  onClick={() =>
                    action.mutate({
                      order,
                      run: () => preparationApi.pickedUp(order.id),
                      done: "retirée",
                    })
                  }
                >
                  Retirée par le client
                </Button>
              </OrderCard>
            ))}
          </Section>

          {done.length > 0 && (
            <Section
              title="Envoyées ou retirées"
              hint="Les deux dernières semaines."
              count={done.length}
            >
              <Container className="divide-y p-0">
                {done.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-6 py-3"
                  >
                    <Text size="small">
                      <span className="font-medium">n° {order.display_id}</span>{" "}
                      · {order.customer.name || order.customer.email} ·{" "}
                      {plural(order.bottles, "bouteille")}
                    </Text>
                    <Text size="small" className="text-ui-fg-subtle">
                      {order.method === "pickup"
                        ? `Retirée ${formatDateTime(order.delivered_at ?? order.created_at)}`
                        : `Expédiée ${formatDateTime(order.shipped_at ?? order.created_at)}${
                            order.tracking_number
                              ? ` · suivi ${order.tracking_number}`
                              : ""
                          }`}
                    </Text>
                  </div>
                ))}
              </Container>
            </Section>
          )}
        </>
      )}
    </div>
  )
}

export const config = defineRouteConfig({
  label: "À préparer",
})

export default PreparationPage
