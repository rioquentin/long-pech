import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  Button,
  Container,
  Heading,
  StatusBadge,
  Table,
  Text,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  VISIT_FORMULA_LABELS,
  VISIT_REQUEST_STATUS_LABELS,
  type VisitRequestStatus,
} from "../../../modules/visit/constants"
import type { AdminVisitRequest } from "../../../modules/visit/types/http"
import { visitApi } from "../../lib/visit-api"

const STATUS_COLORS: Record<VisitRequestStatus, "orange" | "green" | "grey"> = {
  new: "orange",
  confirmed: "green",
  declined: "grey",
}

const formatDay = (day: string | null) =>
  day
    ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "full" }).format(
        new Date(`${day}T12:00:00`),
      )
    : "À convenir"

const formatReceived = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso))

function RequestActions({
  request,
  onChange,
  pending,
}: {
  request: AdminVisitRequest
  onChange: (status: VisitRequestStatus) => void
  pending: boolean
}) {
  if (request.status !== "new") {
    return (
      <Button
        size="small"
        variant="transparent"
        disabled={pending}
        onClick={() => onChange("new")}
      >
        Remettre à traiter
      </Button>
    )
  }
  return (
    <div className="flex gap-2">
      <Button
        size="small"
        variant="secondary"
        disabled={pending}
        onClick={() => onChange("confirmed")}
      >
        Confirmée
      </Button>
      <Button
        size="small"
        variant="transparent"
        disabled={pending}
        onClick={() => onChange("declined")}
      >
        Refusée
      </Button>
    </div>
  )
}

/**
 * Visit requests sent from the storefront's /visites page, newest first. The
 * domain calls or writes back to the visitor, then marks the request.
 */
const VisitRequestsPage = () => {
  const queryClient = useQueryClient()
  const { data, isLoading, error } = useQuery({
    queryKey: ["visit-requests"],
    queryFn: visitApi.list,
  })
  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: VisitRequestStatus }) =>
      visitApi.setStatus(id, status),
    onSuccess: ({ visit_request }) => {
      toast.success(
        `Demande de ${visit_request.name} : ${VISIT_REQUEST_STATUS_LABELS[
          visit_request.status
        ].toLowerCase()}.`,
      )
      queryClient.invalidateQueries({ queryKey: ["visit-requests"] })
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const requests = data?.visit_requests ?? []
  const pendingCount = requests.filter((r) => r.status === "new").length

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">Demandes de visite</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Envoyées depuis la page Visites du site. Rappelez ou écrivez au
            visiteur, puis indiquez la suite donnée.
          </Text>
        </div>
        {pendingCount > 0 && (
          <StatusBadge color="orange">{pendingCount} à traiter</StatusBadge>
        )}
      </div>

      {isLoading && (
        <Text className="px-6 py-4 text-ui-fg-subtle">Chargement…</Text>
      )}
      {error && (
        <Text className="px-6 py-4 text-ui-fg-error">
          {(error as Error).message}
        </Text>
      )}
      {!isLoading && !error && requests.length === 0 && (
        <Text className="px-6 py-4 text-ui-fg-subtle">
          Aucune demande pour l&apos;instant.
        </Text>
      )}

      {requests.length > 0 && (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Reçue</Table.HeaderCell>
              <Table.HeaderCell>Formule</Table.HeaderCell>
              <Table.HeaderCell>Visiteur</Table.HeaderCell>
              <Table.HeaderCell>Date souhaitée</Table.HeaderCell>
              <Table.HeaderCell>Pers.</Table.HeaderCell>
              <Table.HeaderCell>Statut</Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {requests.map((request) => (
              <Table.Row key={request.id} className="align-top">
                <Table.Cell className="whitespace-nowrap">
                  {formatReceived(request.created_at)}
                </Table.Cell>
                <Table.Cell>{VISIT_FORMULA_LABELS[request.formula]}</Table.Cell>
                <Table.Cell className="py-3">
                  <div className="flex flex-col">
                    <Text size="small" weight="plus">
                      {request.name}
                    </Text>
                    <a
                      href={`mailto:${request.email}`}
                      className="text-ui-fg-interactive txt-small"
                    >
                      {request.email}
                    </a>
                    {request.phone && (
                      <a
                        href={`tel:${request.phone}`}
                        className="text-ui-fg-interactive txt-small"
                      >
                        {request.phone}
                      </a>
                    )}
                    {request.message && (
                      <Text
                        size="small"
                        className="mt-1 max-w-md whitespace-pre-line text-ui-fg-subtle"
                      >
                        {request.message}
                      </Text>
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>{formatDay(request.preferred_date)}</Table.Cell>
                <Table.Cell>{request.party_size}</Table.Cell>
                <Table.Cell>
                  <StatusBadge color={STATUS_COLORS[request.status]}>
                    {VISIT_REQUEST_STATUS_LABELS[request.status]}
                  </StatusBadge>
                </Table.Cell>
                <Table.Cell>
                  <RequestActions
                    request={request}
                    pending={setStatus.isPending}
                    onChange={(status) =>
                      setStatus.mutate({ id: request.id, status })
                    }
                  />
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Demandes de visite",
})

export default VisitRequestsPage
