import { forwardRef, type ButtonHTMLAttributes } from "react"

import { cn } from "@/lib/utils"

type SiteButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost"
  isLoading?: boolean
}

const VARIANTS = {
  primary:
    "bg-encre text-craie hover:bg-brique disabled:bg-encre/40 disabled:hover:bg-encre/40",
  secondary:
    "border border-encre text-encre hover:border-brique hover:text-brique disabled:opacity-40",
  ghost:
    "text-encre-2 underline-offset-4 hover:text-brique hover:underline disabled:opacity-40",
} as const

/** The site's button: ink fill, outline, or a plain text action. */
const SiteButton = forwardRef<HTMLButtonElement, SiteButtonProps>(
  (
    { variant = "primary", isLoading, className, children, disabled, ...props },
    ref
  ) => (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center font-text text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre disabled:cursor-not-allowed",
        variant !== "ghost" && "h-12 px-7",
        VARIANTS[variant],
        className
      )}
      {...props}
    >
      {isLoading ? "Un instant…" : children}
    </button>
  )
)

SiteButton.displayName = "SiteButton"

export default SiteButton
