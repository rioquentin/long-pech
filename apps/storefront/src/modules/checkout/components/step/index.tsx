"use client"

import { usePathname, useRouter } from "next/navigation"

export type CheckoutStepState = "open" | "done" | "todo"

/**
 * One step of the checkout: its number and title, then the form while it is
 * open, or a short summary with "Modifier" once it is done. A step not reached
 * yet shows its title only, faded.
 */
const CheckoutStep = ({
  step,
  number,
  title,
  state,
  summary,
  children,
}: {
  /** Value of the `step` search param that opens this step. */
  step: string
  number: number
  title: string
  state: CheckoutStepState
  summary?: React.ReactNode
  children: React.ReactNode
}) => {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <section
      aria-labelledby={`checkout-step-${step}`}
      className="border-t border-encre/80 pb-10 pt-6"
      data-testid={`checkout-step-${step}`}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id={`checkout-step-${step}`}
          className={
            "flex items-baseline gap-4 font-display text-[1.7rem] leading-tight " +
            (state === "todo" ? "text-encre/35" : "text-encre")
          }
        >
          <span className="font-text text-[12px] font-semibold tracking-[0.18em] text-brique">
            {String(number).padStart(2, "0")}
          </span>
          {title}
        </h2>
        {state === "done" && (
          <button
            type="button"
            onClick={() =>
              router.push(`${pathname}?step=${step}`, { scroll: false })
            }
            className="font-text text-[13px] text-encre-2 underline underline-offset-4 transition-colors hover:text-brique"
            data-testid={`edit-${step}-button`}
          >
            Modifier<span className="sr-only"> : {title}</span>
          </button>
        )}
      </div>
      {state === "open" && <div className="mt-7">{children}</div>}
      {state === "done" && summary && (
        <div className="mt-4 pl-[2.6rem] font-text text-[14px] leading-relaxed text-encre-2">
          {summary}
        </div>
      )}
    </section>
  )
}

export default CheckoutStep
