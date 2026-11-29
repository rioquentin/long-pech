import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

import { VISIT_MODULE } from "../modules/visit"
import {
  VISIT_FORMULA_LABELS,
  VISIT_REQUEST_CREATED,
} from "../modules/visit/constants"
import type VisitModuleService from "../modules/visit/service"

/**
 * Tells the domain a visit request came in: a notification in the admin's
 * feed, and an e-mail to the domain's address (VISIT_REQUESTS_EMAIL). Until an
 * e-mail provider is set up, the "email" channel only logs the message.
 */
export default async function visitRequestCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const visits = container.resolve<VisitModuleService>(VISIT_MODULE)
  const notifications = container.resolve(Modules.NOTIFICATION)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const request = await visits.retrieveVisitRequest(data.id)

  const formula = VISIT_FORMULA_LABELS[request.formula]
  const when = request.preferred_date
    ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "full" }).format(
        new Date(`${request.preferred_date}T12:00:00`),
      )
    : "date à convenir"
  const summary = `${request.name}, ${request.party_size} pers., ${when}`

  await notifications.createNotifications({
    to: "",
    channel: "feed",
    template: "admin-ui",
    data: {
      title: `Demande de visite : ${formula}`,
      description: summary,
    },
  })

  const to = process.env.VISIT_REQUESTS_EMAIL
  if (!to) {
    logger.warn(
      "VISIT_REQUESTS_EMAIL is not set: no e-mail for this visit request.",
    )
    return
  }
  await notifications.createNotifications({
    to,
    channel: "email",
    template: "visit-request-created",
    data: {
      subject: `Demande de visite : ${formula}`,
      formula,
      name: request.name,
      email: request.email,
      phone: request.phone,
      preferred_date: when,
      party_size: request.party_size,
      message: request.message,
    },
  })
}

export const config: SubscriberConfig = {
  event: VISIT_REQUEST_CREATED,
}
