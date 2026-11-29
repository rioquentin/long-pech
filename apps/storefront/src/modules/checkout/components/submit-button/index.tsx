"use client"

import React from "react"
import { useFormStatus } from "react-dom"

import SiteButton from "@modules/common/components/site-button"

/** Submit button of a form, busy while the form's action runs. */
export function SubmitButton({
  children,
  variant = "primary",
  size: _size,
  className,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  variant?: "primary" | "secondary" | "transparent" | null
  size?: "small" | "medium" | "large"
  className?: string
  "data-testid"?: string
}) {
  const { pending } = useFormStatus()

  return (
    <SiteButton
      type="submit"
      isLoading={pending}
      variant={
        variant === "secondary"
          ? "secondary"
          : variant === "transparent"
          ? "ghost"
          : "primary"
      }
      className={className}
      data-testid={dataTestId}
    >
      {children}
    </SiteButton>
  )
}
