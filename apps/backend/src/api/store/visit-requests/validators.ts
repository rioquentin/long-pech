import { z } from "@medusajs/framework/zod"

import {
  MAX_GROUP_SIZE,
  VISIT_FORMULAS,
} from "../../../modules/visit/constants"

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value ? value : null))

/** Today in France, as YYYY-MM-DD. */
const todayInFrance = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(
    new Date(),
  )

export const StoreCreateVisitRequest = z
  .object({
    formula: z.enum(VISIT_FORMULAS, {
      message: "Choisissez une formule.",
    }),
    name: z
      .string()
      .trim()
      .min(2, "Indiquez votre nom.")
      .max(120, "Ce nom est trop long."),
    email: z.string().trim().email("Cette adresse e-mail n'est pas valide."),
    phone: optionalText(30),
    preferred_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Cette date n'est pas valide.")
      .refine((date) => date >= todayInFrance(), "Choisissez une date à venir.")
      .optional()
      .or(z.literal(""))
      .transform((value) => (value ? value : null)),
    party_size: z.coerce
      .number()
      .int("Indiquez un nombre de personnes.")
      .min(1, "Indiquez au moins une personne.")
      .max(
        MAX_GROUP_SIZE,
        `Le domaine accueille jusqu'à ${MAX_GROUP_SIZE} personnes.`,
      ),
    message: optionalText(2000),
    /** Honeypot: hidden from people, filled in by bots. */
    website: z.string().optional(),
  })
  .refine((request) => request.formula !== "group" || request.party_size >= 6, {
    message: "Une visite de groupe réunit au moins 6 personnes.",
    path: ["party_size"],
  })

export type StoreCreateVisitRequestType = z.infer<
  typeof StoreCreateVisitRequest
>
