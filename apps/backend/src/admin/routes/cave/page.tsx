import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Badge,
  Button,
  Container,
  Heading,
  Input,
  Switch,
  Text,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState, type FormEvent } from "react"

import type {
  AdminCaveCuvee,
  AdminCaveStockResponse,
  AdminCaveWine,
} from "../../../api/admin/cave/types"
import { caveApi, type StockMode } from "../../lib/cave-api"

const QUERY_KEY = ["cave"]

/** Below this many bottles, the stock is shown as low. */
const LOW_STOCK = 12

const bottles = (count: number) => `${count} bouteille${count > 1 ? "s" : ""}`

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(
    amount,
  )

/** "6,50" or "6.50" → 6.5; null when it isn't a price. */
const parsePrice = (value: string) => {
  const price = Number(value.replace(",", ".").replace(/[^\d.]/g, ""))
  return value.trim() && Number.isFinite(price) ? price : null
}

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Une erreur est survenue."

/** What a stock change did, in words, for the confirmation. */
const describeChange = (result: AdminCaveStockResponse) => {
  const difference = result.stocked_quantity - result.previous
  return difference < 0
    ? `${bottles(-difference)} en moins`
    : difference > 0
      ? `${bottles(difference)} en plus`
      : "Stock inchangé"
}

/** One wine: its stock, quick buttons, a field for any number, its price. */
function WineRow({
  cuvee,
  wine,
}: {
  cuvee: AdminCaveCuvee
  wine: AdminCaveWine
}) {
  const queryClient = useQueryClient()
  const [count, setCount] = useState("")
  const [editingPrice, setEditingPrice] = useState(false)
  const [price, setPrice] = useState("")

  const refresh = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY })

  const stock = useMutation({
    mutationFn: ({ mode, quantity }: { mode: StockMode; quantity: number }) =>
      caveApi.changeStock(wine.variant_id, mode, quantity),
    onSuccess: (result) => {
      setCount("")
      refresh()
      toast.success(`${cuvee.title} : ${describeChange(result)}`, {
        description: `Il en reste ${bottles(result.stocked_quantity)} en cave.`,
        action: {
          label: "Annuler",
          altText: "Annuler ce changement de stock",
          onClick: () =>
            stock.mutate({ mode: "set", quantity: result.previous }),
        },
      })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const priceChange = useMutation({
    mutationFn: (amount: number) => caveApi.setPrice(wine.variant_id, amount),
    onSuccess: (result) => {
      setEditingPrice(false)
      refresh()
      toast.success(
        `${cuvee.title} : ${formatPrice(result.price)} la bouteille`,
        {
          description:
            "Les prix par carton suivent (−5 % dès 3, −10 % dès 6, −15 % dès 12).",
        },
      )
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const quantity = Number(count)
  const validCount =
    count.trim() !== "" && Number.isInteger(quantity) && quantity >= 0
  const busy = stock.isPending

  const submitPrice = (event: FormEvent) => {
    event.preventDefault()
    const amount = parsePrice(price)
    if (amount === null || amount <= 0) {
      toast.error("Indiquez un prix, par exemple 9,50.")
      return
    }
    priceChange.mutate(amount)
  }

  const tracked = wine.stocked !== null
  const stocked = wine.stocked ?? 0
  const low = tracked && stocked <= LOW_STOCK

  return (
    <div className="flex flex-col gap-4 px-6 pb-5 pt-2 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 lg:w-36 lg:shrink-0">
        <Text className="text-ui-fg-subtle">{wine.title}</Text>
      </div>

      <div className="flex items-baseline gap-2 lg:w-36 lg:shrink-0">
        {tracked ? (
          <>
            <span
              className={`text-3xl font-semibold tabular-nums ${
                stocked === 0
                  ? "text-ui-fg-error"
                  : low
                    ? "text-ui-tag-orange-text"
                    : "text-ui-fg-base"
              }`}
            >
              {stocked}
            </span>
            <div>
              <Text size="small">
                {stocked === 0
                  ? "épuisé"
                  : stocked > 1
                    ? "bouteilles"
                    : "bouteille"}
              </Text>
              {wine.reserved > 0 && (
                <Text size="xsmall" className="text-ui-fg-subtle">
                  dont {wine.reserved} pour des commandes
                </Text>
              )}
            </div>
          </>
        ) : (
          <Text size="small" className="text-ui-fg-subtle">
            Stock non suivi
          </Text>
        )}
      </div>

      {tracked && (
        <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap">
          <Button
            variant="secondary"
            disabled={busy || stocked < 1}
            onClick={() => stock.mutate({ mode: "remove", quantity: 1 })}
          >
            −1
          </Button>
          <Button
            variant="secondary"
            disabled={busy || stocked < 6}
            onClick={() => stock.mutate({ mode: "remove", quantity: 6 })}
          >
            −6
          </Button>
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Nombre"
            aria-label={`Nombre de bouteilles, ${cuvee.title} ${wine.title}`}
            value={count}
            onChange={(event) => setCount(event.target.value)}
            className="w-20"
          />
          <Button
            variant="secondary"
            disabled={busy || !validCount || quantity === 0}
            onClick={() => stock.mutate({ mode: "remove", quantity })}
          >
            Retirer
          </Button>
          <Button
            variant="secondary"
            disabled={busy || !validCount || quantity === 0}
            onClick={() => stock.mutate({ mode: "add", quantity })}
          >
            Ajouter
          </Button>
          <Button
            variant="transparent"
            className="whitespace-nowrap"
            disabled={busy || !validCount}
            onClick={() => stock.mutate({ mode: "set", quantity })}
          >
            C'est le total
          </Button>
        </div>
      )}

      <div className="whitespace-nowrap lg:ml-auto lg:text-right">
        {editingPrice ? (
          <form
            onSubmit={submitPrice}
            className="flex items-center gap-2 lg:justify-end"
          >
            <Input
              autoFocus
              inputMode="decimal"
              aria-label={`Prix d'une bouteille, ${cuvee.title}`}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="w-24"
            />
            <Text size="small">€</Text>
            <Button
              type="submit"
              size="small"
              isLoading={priceChange.isPending}
            >
              OK
            </Button>
            <Button
              type="button"
              size="small"
              variant="transparent"
              onClick={() => setEditingPrice(false)}
            >
              Annuler
            </Button>
          </form>
        ) : (
          <div className="flex items-baseline gap-3 lg:justify-end">
            <Text>
              {wine.price !== null ? formatPrice(wine.price) : "Pas de prix"}
              <span className="text-ui-fg-subtle"> la bouteille</span>
            </Text>
            <Button
              size="small"
              variant="transparent"
              onClick={() => {
                setPrice(
                  wine.price !== null
                    ? wine.price.toFixed(2).replace(".", ",")
                    : "",
                )
                setEditingPrice(true)
              }}
            >
              Modifier
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

/** A cuvée: on sale or not, then its wines. */
function CuveeBlock({ cuvee }: { cuvee: AdminCaveCuvee }) {
  const queryClient = useQueryClient()
  const onSale = useMutation({
    mutationFn: (value: boolean) => caveApi.setOnSale(cuvee.product_id, value),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
      toast.success(
        result.on_sale
          ? `${cuvee.title} est en vente sur le site.`
          : `${cuvee.title} est retiré du site.`,
      )
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
  const switchId = `on-sale-${cuvee.product_id}`

  return (
    <div className={cuvee.on_sale ? "" : "bg-ui-bg-subtle"}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 pt-5">
        <div className="flex items-center gap-2">
          <Text weight="plus" size="large">
            {cuvee.title}
          </Text>
          {!cuvee.on_sale && <Badge color="grey">Pas sur le site</Badge>}
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id={switchId}
            checked={cuvee.on_sale}
            disabled={onSale.isPending}
            onCheckedChange={(value) => onSale.mutate(value)}
          />
          <label htmlFor={switchId} className="cursor-pointer">
            <Text size="small">En vente sur le site</Text>
          </label>
        </div>
      </div>
      {cuvee.wines.map((wine) => (
        <WineRow key={wine.variant_id} cuvee={cuvee} wine={wine} />
      ))}
    </div>
  )
}

const CavePage = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: caveApi.list,
  })

  return (
    <div className="flex flex-col gap-y-4">
      <Container className="px-6 py-4">
        <Heading level="h1">Cave</Heading>
        <Text size="small" className="mt-1 text-ui-fg-subtle">
          Les bouteilles que le site peut vendre. Vendu au caveau ou par
          téléphone ? Retirez les bouteilles ici. Les commandes du site les
          retirent toutes seules à l'envoi ou au retrait.
        </Text>
      </Container>

      {isLoading && (
        <Container className="px-6 py-4">
          <Text>Chargement…</Text>
        </Container>
      )}
      {isError && (
        <Container className="px-6 py-4">
          <Text className="text-ui-fg-error">{errorMessage(error)}</Text>
        </Container>
      )}

      {data?.ranges.map((range) => (
        <Container key={range.title} className="divide-y p-0">
          <div className="px-6 py-4">
            <Heading level="h2">{range.title}</Heading>
          </div>
          {range.cuvees.map((cuvee) => (
            <CuveeBlock key={cuvee.product_id} cuvee={cuvee} />
          ))}
        </Container>
      ))}
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Cave",
})

export default CavePage
