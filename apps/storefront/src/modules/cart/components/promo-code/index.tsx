"use client"

import { useState, type FormEvent } from "react"

import { applyPromotions } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { HttpTypes } from "@medusajs/types"

/**
 * Promotion codes on the cart: a discreet link that opens the field, the
 * codes already applied, each removable unless the promotion is automatic.
 */
export default function PromoCode({ cart }: { cart: HttpTypes.StoreCart }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const applied = (cart.promotions ?? []).filter(
    (promotion): promotion is typeof promotion & { code: string } =>
      Boolean(promotion.code)
  )
  const appliedCodes = applied.map((promotion) => promotion.code)

  const update = async (codes: string[]) => {
    setPending(true)
    setError(null)
    try {
      await applyPromotions(codes)
      notifyCartUpdated()
      setCode("")
    } catch {
      setError("Ce code n'est pas valable.")
    }
    setPending(false)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = code.trim()
    if (trimmed) {
      update([...appliedCodes, trimmed])
    }
  }

  return (
    <div>
      {applied.length > 0 && (
        <ul className="mb-3 space-y-1.5" data-testid="discount-row">
          {applied.map((promotion) => (
            <li
              key={promotion.id}
              className="flex items-center justify-between text-[14px]"
            >
              <span className="font-mono text-[13px] uppercase tracking-wider text-encre">
                {promotion.code}
              </span>
              {!promotion.is_automatic && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    update(appliedCodes.filter((c) => c !== promotion.code))
                  }
                  className="text-[12px] text-encre-2 underline-offset-4 hover:text-brique hover:underline"
                  data-testid="remove-discount-button"
                >
                  Retirer
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {open ? (
        <form onSubmit={submit} className="flex gap-2">
          <label className="sr-only" htmlFor="promotion-input">
            Code promo
          </label>
          <input
            id="promotion-input"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Code promo"
            autoComplete="off"
            className="h-10 min-w-0 flex-1 border border-pierre bg-craie px-3 text-[14px] uppercase tracking-wider text-encre outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-encre-2/50 focus:border-encre"
            data-testid="discount-input"
          />
          <button
            type="submit"
            disabled={pending || !code.trim()}
            className="h-10 border border-encre px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-encre transition-colors hover:border-brique hover:text-brique disabled:opacity-40"
            data-testid="discount-apply-button"
          >
            {pending ? "…" : "Appliquer"}
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-[13px] text-encre-2 underline decoration-pierre underline-offset-4 transition-colors hover:text-brique"
          data-testid="add-discount-button"
        >
          Vous avez un code promo ?
        </button>
      )}
      {error && <p className="mt-2 text-[13px] text-brique">{error}</p>}
    </div>
  )
}
