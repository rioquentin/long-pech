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
  pending: pendingProp,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  variant?: "primary" | "secondary" | "transparent" | null
  size?: "small" | "medium" | "large"
  className?: string
  /** For forms sent by `onSubmit`, which `useFormStatus` does not see. */
  pending?: boolean
  "data-testid"?: string
}) {
  const status = useFormStatus()
  const pending = pendingProp ?? status.pending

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
