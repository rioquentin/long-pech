"use client"

import { useActionState, useEffect, useState } from "react"

import { createTransferRequest } from "@lib/data/orders"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"

/**
 * Attach an order placed without being signed in to the account: Medusa
 * sends a confirmation e-mail to the order's address.
 */
export default function TransferRequestForm() {
  const [showSuccess, setShowSuccess] = useState(false)

  const [state, formAction] = useActionState(createTransferRequest, {
    success: false,
    error: null,
    order: null,
  })

  useEffect(() => {
    if (state.success && state.order) {
      setShowSuccess(true)
    }
  }, [state.success, state.order])

  return (
    <section
      aria-labelledby="transfer-title"
      className="mt-14 border-t border-pierre pt-10 font-text"
    >
      <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
        <div>
          <h2 id="transfer-title" className="font-display text-[1.35rem]">
            Rattacher une commande
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-encre-2">
            Une commande passée sans être connecté ? Rattachez-la à votre compte
            avec son numéro.
          </p>
        </div>
        <form action={formAction} className="flex flex-col gap-y-4">
          <Input
            label="Numéro de commande"
            name="order_id"
            id="transfer-order-id"
            required
          />
          <SubmitButton variant="secondary" className="self-start">
            Demander le rattachement
          </SubmitButton>
        </form>
      </div>
      {!state.success && state.error && (
        <p role="alert" className="mt-4 text-[14px] text-brique">
          Cette commande n&apos;a pas pu être rattachée. Vérifiez le numéro.
        </p>
      )}
      {showSuccess && (
        <div
          role="status"
          className="mt-6 flex items-start justify-between gap-x-6 border border-pierre bg-calcaire/60 px-5 py-4"
        >
          <p className="text-[14.5px] text-encre">
            Demande envoyée. Un e-mail de confirmation est parti à{" "}
            <strong>{state.order?.email}</strong>.
          </p>
          <button
            type="button"
            onClick={() => setShowSuccess(false)}
            className="text-[12px] font-semibold uppercase tracking-[0.14em] text-encre-2 hover:text-brique"
          >
            Fermer
          </button>
        </div>
      )}
    </section>
  )
}
