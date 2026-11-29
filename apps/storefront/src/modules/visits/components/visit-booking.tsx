"use client"

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react"

import {
  sendVisitRequest,
  type VisitFormula,
  type VisitRequestInput,
} from "@lib/data/visits"
import { DOMAIN_CONTACT } from "@lib/domain"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ToComplete } from "@modules/legal/components/legal-page"

import { VISIT_OFFERS, type VisitOffer } from "../content"

const MAX_PARTY = 20

const mailtoFor = (offer: VisitOffer) => {
  const subject = `Demande de visite : ${offer.title}`
  const body = [
    "Bonjour,",
    "",
    `Je souhaiterais réserver : ${offer.title}.`,
    "Date souhaitée : ",
    "Nombre de personnes : ",
    "Téléphone : ",
    "",
    "Merci,",
  ].join("\n")
  return `mailto:${DOMAIN_CONTACT.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`
}

/** Today in France, as YYYY-MM-DD, for the date field's minimum. */
const todayInFrance = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(
    new Date()
  )

type FieldErrors = Partial<Record<keyof VisitRequestInput, string>>

function validate(input: VisitRequestInput): FieldErrors {
  const errors: FieldErrors = {}
  if (input.name.trim().length < 2) {
    errors.name = "Indiquez votre nom."
  }
  if (!/^\S+@\S+\.\S+$/.test(input.email.trim())) {
    errors.email = "Cette adresse e-mail n'est pas valide."
  }
  if (input.preferred_date && input.preferred_date < todayInFrance()) {
    errors.preferred_date = "Choisissez une date à venir."
  }
  if (
    !Number.isInteger(input.party_size) ||
    input.party_size < 1 ||
    input.party_size > MAX_PARTY
  ) {
    errors.party_size = `Indiquez un nombre de personnes, de 1 à ${MAX_PARTY}.`
  } else if (input.formula === "group" && input.party_size < 6) {
    errors.party_size = "Une visite de groupe réunit au moins 6 personnes."
  }
  return errors
}

function DetailRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-x-4 py-2.5">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-encre-2 pt-[0.2em]">
        {term}
      </dt>
      <dd className="text-[14.5px] leading-relaxed text-encre">{children}</dd>
    </div>
  )
}

function Field({
  label,
  hint,
  error,
  children,
  id,
}: {
  label: string
  hint?: string
  error?: string
  id: string
  children: ReactNode
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2"
      >
        {label}
        {hint && (
          <span className="ml-2 normal-case tracking-normal text-encre-2/70">
            {hint}
          </span>
        )}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-brique">
          {error}
        </p>
      )}
    </div>
  )
}

const inputClass =
  "h-12 w-full border border-pierre bg-craie px-4 text-[15px] text-encre outline-none transition-colors placeholder:text-encre-2/50 hover:border-encre/50 focus:border-encre aria-[invalid=true]:border-brique"

/**
 * The visit formulas, each with three ways to ask for a date (the form below,
 * a phone call, an e-mail), then the request form itself. The form posts to
 * the backend, which records the request and notifies the domain.
 */
export default function VisitBooking() {
  const formRef = useRef<HTMLFormElement>(null)
  const id = useId()
  const [formula, setFormula] = useState<VisitFormula>("tasting")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle"
  )
  const [serverError, setServerError] = useState<string | null>(null)
  const [phone] = DOMAIN_CONTACT.phones

  const choose = (offer: VisitOffer) => {
    setFormula(offer.formula)
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    window.setTimeout(
      () =>
        formRef.current
          ?.querySelector<HTMLInputElement>("input[name=name]")
          ?.focus({ preventScroll: true }),
      400
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const input: VisitRequestInput = {
      formula,
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      preferred_date: String(data.get("preferred_date") ?? ""),
      party_size: Number(data.get("party_size")),
      message: String(data.get("message") ?? ""),
      website: String(data.get("website") ?? ""),
    }
    const found = validate(input)
    setErrors(found)
    setServerError(null)
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0]
      event.currentTarget.querySelector<HTMLElement>(`[name=${first}]`)?.focus()
      return
    }
    setStatus("sending")
    const result = await sendVisitRequest(input)
    if (result.ok) {
      setStatus("sent")
    } else {
      setStatus("failed")
      setServerError(result.error)
    }
  }

  const fieldProps = (name: keyof VisitRequestInput) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  })

  return (
    <>
      <ul className="grid gap-8 lg:grid-cols-3">
        {VISIT_OFFERS.map((offer) => (
          <li
            key={offer.formula}
            className="flex flex-col border border-encre/80 bg-craie"
          >
            <div className="flex-1 px-7 pb-6 pt-8">
              <h3 className="font-display text-[1.75rem] leading-tight">
                {offer.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-encre-2">
                {offer.summary}
              </p>
              <dl className="mt-6 divide-y divide-pierre border-y border-pierre">
                <DetailRow term="Compris">
                  <ul className="space-y-1">
                    {offer.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                    {offer.missing.includes && (
                      <li>
                        <ToComplete>{offer.missing.includes}</ToComplete>
                      </li>
                    )}
                  </ul>
                </DetailRow>
                <DetailRow term="Pour qui">
                  {offer.audience ?? (
                    <ToComplete>{offer.missing.audience}</ToComplete>
                  )}
                </DetailRow>
                <DetailRow term="Durée">
                  <ToComplete>{offer.missing.duration}</ToComplete>
                </DetailRow>
                <DetailRow term="Tarif">
                  <ToComplete>{offer.missing.price}</ToComplete>
                </DetailRow>
                <DetailRow term="Réservation">
                  {offer.booking ?? (
                    <ToComplete>{offer.missing.booking}</ToComplete>
                  )}
                </DetailRow>
              </dl>
            </div>
            <div className="border-t border-encre/80">
              <button
                type="button"
                onClick={() => choose(offer)}
                className="flex h-12 w-full items-center justify-center bg-encre text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre"
              >
                Demander une date
              </button>
              <div className="grid grid-cols-2 divide-x divide-encre/80">
                <a
                  href={`tel:${phone.tel}`}
                  className="flex h-11 items-center justify-center text-[12px] font-semibold uppercase tracking-[0.14em] text-encre transition-colors hover:text-brique"
                >
                  Appeler
                </a>
                <a
                  href={mailtoFor(offer)}
                  className="flex h-11 items-center justify-center text-[12px] font-semibold uppercase tracking-[0.14em] text-encre transition-colors hover:text-brique"
                >
                  Écrire
                </a>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <section
        aria-labelledby="demande-title"
        className="mt-28 grid gap-y-10 border-t border-encre pt-12 lg:mt-36 lg:grid-cols-12 lg:gap-x-12"
      >
        <div className="lg:col-span-4">
          <h2
            id="demande-title"
            className="font-display text-[2rem] leading-tight lg:text-[2.4rem]"
          >
            Demander une date
          </h2>
          <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-encre-2">
            Remplissez ce formulaire, ou appelez le domaine au{" "}
            <a
              href={`tel:${phone.tel}`}
              className="whitespace-nowrap text-encre underline decoration-pierre underline-offset-4 hover:text-brique"
            >
              {phone.display}
            </a>
            . Chaque demande est confirmée personnellement.
          </p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {status === "sent" ? (
            <div
              role="status"
              className="border border-encre/80 bg-craie px-8 py-10"
            >
              <p className="font-display text-[1.6rem] leading-snug">
                Merci, votre demande est envoyée.
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-encre-2">
                Le domaine vous recontacte pour confirmer la date.
              </p>
            </div>
          ) : (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="scroll-mt-28 space-y-7"
            >
              <fieldset>
                <legend className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2">
                  Formule
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {VISIT_OFFERS.map((offer) => {
                    const active = offer.formula === formula
                    return (
                      <label
                        key={offer.formula}
                        className={`cursor-pointer border px-4 py-2 text-[14px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-encre ${
                          active
                            ? "border-encre bg-encre text-craie"
                            : "border-pierre text-encre hover:border-encre"
                        }`}
                      >
                        <input
                          type="radio"
                          name="formula"
                          value={offer.formula}
                          checked={active}
                          onChange={() => setFormula(offer.formula)}
                          className="sr-only"
                        />
                        {offer.title}
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <div className="grid gap-7 sm:grid-cols-2">
                <Field label="Nom" id={`${id}-name`} error={errors.name}>
                  <input
                    {...fieldProps("name")}
                    autoComplete="name"
                    className={inputClass}
                  />
                </Field>
                <Field label="E-mail" id={`${id}-email`} error={errors.email}>
                  <input
                    {...fieldProps("email")}
                    type="email"
                    autoComplete="email"
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Téléphone"
                  hint="facultatif"
                  id={`${id}-phone`}
                  error={errors.phone}
                >
                  <input
                    {...fieldProps("phone")}
                    type="tel"
                    autoComplete="tel"
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Date souhaitée"
                  hint="facultatif"
                  id={`${id}-preferred_date`}
                  error={errors.preferred_date}
                >
                  <input
                    {...fieldProps("preferred_date")}
                    type="date"
                    min={todayInFrance()}
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Nombre de personnes"
                  id={`${id}-party_size`}
                  error={errors.party_size}
                >
                  <input
                    {...fieldProps("party_size")}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={MAX_PARTY}
                    defaultValue={2}
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="Message" hint="facultatif" id={`${id}-message`}>
                <textarea
                  {...fieldProps("message")}
                  rows={4}
                  className={`${inputClass} h-auto py-3`}
                />
              </Field>

              {/* Honeypot: hidden from people and screen readers. */}
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 overflow-hidden"
              >
                <label>
                  Site web
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              {serverError && (
                <p role="alert" className="text-[14px] text-brique">
                  {serverError}
                </p>
              )}

              <div className="flex flex-col gap-y-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex h-12 items-center justify-center bg-encre px-8 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre disabled:bg-encre/40"
                >
                  {status === "sending" ? "Envoi…" : "Envoyer la demande"}
                </button>
                <p className="max-w-[44ch] text-[12.5px] leading-relaxed text-encre-2">
                  Vos coordonnées servent uniquement à répondre à cette demande
                  (
                  <LocalizedClientLink
                    href="/confidentialite"
                    className="underline decoration-pierre underline-offset-4 hover:text-brique"
                  >
                    confidentialité
                  </LocalizedClientLink>
                  ).
                </p>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
