"use client"

import { ChevronDown } from "lucide-react"
import { useId, useState, type ReactNode } from "react"

/**
 * On phones the order sits above the steps: folded to one line with the
 * total, so the form starts on the first screen. Always open from `lg`.
 */
const SummaryDisclosure = ({
  total,
  children,
}: {
  total: string
  children: ReactNode
}) => {
  const [open, setOpen] = useState(false)
  const bodyId = useId()

  return (
    <>
      <h2 className="hidden font-display text-[1.6rem] lg:block">
        Votre commande
      </h2>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-4 text-left lg:hidden"
        data-testid="summary-toggle"
      >
        <span className="font-display text-[1.4rem]">Votre commande</span>
        <span className="flex items-center gap-x-2 font-text text-[15px] tabular-nums text-encre">
          {total}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>
      <div id={bodyId} className={open ? "block" : "hidden lg:block"}>
        {children}
      </div>
    </>
  )
}

export default SummaryDisclosure
