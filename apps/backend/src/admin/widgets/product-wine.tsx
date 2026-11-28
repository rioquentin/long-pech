import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import {
  Badge,
  Button,
  Container,
  Heading,
  Select,
  Table,
  Text,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import { WINE_COLOR_LABELS } from "../../modules/wine/constants"
import type {
  AdminProductWineResponse,
  AdminWineVintage,
} from "../../modules/wine/types/http"
import { CuveeForm } from "../components/wine/cuvee-form"
import { VintageDrawer } from "../components/wine/vintage-drawer"
import {
  wineApi,
  wineQueryKey,
  type CuveePayload,
  type VintagePayload,
} from "../lib/wine-api"

const NO_VINTAGE = "none"

/**
 * "Fiche vin" on the product page: the cuvée (colour, appellation, grapes,
 * serving, pairings), its vintages, and which vintage each variant sells.
 */
const ProductWineWidget = ({ data: product }: DetailWidgetProps<AdminProduct>) => {
  const queryClient = useQueryClient()
  const prompt = usePrompt()
  const key = wineQueryKey(product.id)
  const { data, isLoading, error } = useQuery({
    queryKey: key,
    queryFn: () => wineApi.get(product.id),
  })

  const [drawer, setDrawer] = useState<{
    open: boolean
    vintage: AdminWineVintage | null
  }>({ open: false, vintage: null })

  const onSuccess = (message: string) => (result: AdminProductWineResponse) => {
    queryClient.setQueryData(key, result)
    toast.success(message)
  }
  const onError = (err: Error) => toast.error(err.message)

  const saveCuvee = useMutation({
    mutationFn: (payload: CuveePayload) => wineApi.saveCuvee(product.id, payload),
    onSuccess: onSuccess("Fiche vin enregistrée"),
    onError,
  })
  const saveVintage = useMutation({
    mutationFn: ({ id, payload }: { id: string | null; payload: VintagePayload }) =>
      id
        ? wineApi.updateVintage(product.id, id, payload)
        : wineApi.createVintage(product.id, payload),
    onSuccess: (result: AdminProductWineResponse) => {
      onSuccess("Millésime enregistré")(result)
      setDrawer({ open: false, vintage: null })
    },
    onError,
  })
  const deleteVintage = useMutation({
    mutationFn: (id: string) => wineApi.deleteVintage(product.id, id),
    onSuccess: onSuccess("Millésime supprimé"),
    onError,
  })
  const setVariantVintage = useMutation({
    mutationFn: ({ variantId, vintageId }: { variantId: string; vintageId: string | null }) =>
      wineApi.setVariantVintage(product.id, variantId, vintageId),
    onSuccess: onSuccess("Variante mise à jour"),
    onError,
  })

  const confirmDelete = async (vintage: AdminWineVintage) => {
    const confirmed = await prompt({
      title: `Supprimer le millésime ${vintage.year} ?`,
      description:
        "Ses informations seront supprimées et les variantes liées n'auront plus de millésime.",
      confirmText: "Supprimer",
      cancelText: "Annuler",
    })
    if (confirmed) {
      deleteVintage.mutate(vintage.id)
    }
  }

  const cuvee = data?.cuvee ?? null

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Fiche vin</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Cuvée, cépages, millésimes et formats vendus.
          </Text>
        </div>
        {cuvee && <Badge size="small">{WINE_COLOR_LABELS[cuvee.color]}</Badge>}
      </div>

      {isLoading && (
        <Text size="small" className="px-6 py-4 text-ui-fg-subtle">
          Chargement…
        </Text>
      )}
      {error && (
        <Text size="small" className="px-6 py-4 text-ui-fg-error">
          {error.message}
        </Text>
      )}

      {data && (
        <CuveeForm
          key={cuvee?.id ?? "new"}
          cuvee={cuvee}
          saving={saveCuvee.isPending}
          onSave={(payload) => saveCuvee.mutate(payload)}
        />
      )}

      {cuvee && (
        <div className="flex flex-col gap-y-3 px-6 py-4">
          <div className="flex items-center justify-between">
            <Heading level="h3">Millésimes</Heading>
            <Button
              size="small"
              variant="secondary"
              onClick={() => setDrawer({ open: true, vintage: null })}
            >
              Ajouter un millésime
            </Button>
          </div>
          {cuvee.vintages.length ? (
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell>Année</Table.HeaderCell>
                  <Table.HeaderCell>Degré</Table.HeaderCell>
                  <Table.HeaderCell>À boire jusqu'en</Table.HeaderCell>
                  <Table.HeaderCell />
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {cuvee.vintages.map((vintage) => (
                  <Table.Row key={vintage.id}>
                    <Table.Cell>{vintage.year}</Table.Cell>
                    <Table.Cell>
                      {vintage.abv != null
                        ? `${vintage.abv.toLocaleString("fr-FR")} % vol.`
                        : "—"}
                    </Table.Cell>
                    <Table.Cell>{vintage.cellaring_until ?? "—"}</Table.Cell>
                    <Table.Cell className="text-right">
                      <Button
                        size="small"
                        variant="transparent"
                        onClick={() => setDrawer({ open: true, vintage })}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="small"
                        variant="transparent"
                        onClick={() => confirmDelete(vintage)}
                      >
                        Supprimer
                      </Button>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          ) : (
            <Text size="small" className="text-ui-fg-subtle">
              Aucun millésime pour l'instant.
            </Text>
          )}
        </div>
      )}

      {cuvee && data && data.variants.length > 0 && (
        <div className="flex flex-col gap-y-3 px-6 py-4">
          <div>
            <Heading level="h3">Variantes</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Le millésime vendu par chaque variante (format).
            </Text>
          </div>
          {data.variants.map((variant) => (
            <div key={variant.id} className="flex items-center justify-between gap-x-4">
              <Text size="small">{variant.title}</Text>
              <div className="w-48">
                <Select
                  size="small"
                  value={variant.vintage_id ?? NO_VINTAGE}
                  onValueChange={(value) =>
                    setVariantVintage.mutate({
                      variantId: variant.id,
                      vintageId: value === NO_VINTAGE ? null : value,
                    })
                  }
                >
                  <Select.Trigger>
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value={NO_VINTAGE}>Aucun millésime</Select.Item>
                    {cuvee.vintages.map((vintage) => (
                      <Select.Item key={vintage.id} value={vintage.id}>
                        {vintage.year}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select>
              </div>
            </div>
          ))}
        </div>
      )}

      <VintageDrawer
        key={drawer.vintage?.id ?? (drawer.open ? "new-open" : "new")}
        open={drawer.open}
        vintage={drawer.vintage}
        saving={saveVintage.isPending}
        onOpenChange={(open) => setDrawer((state) => ({ ...state, open }))}
        onSave={(payload) =>
          saveVintage.mutate({ id: drawer.vintage?.id ?? null, payload })
        }
      />
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details",
})

export default ProductWineWidget
