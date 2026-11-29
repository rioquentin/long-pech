import React, { useImperativeHandle, useState } from "react"

import Eye from "@modules/common/icons/eye"
import EyeOff from "@modules/common/icons/eye-off"

type InputProps = Omit<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
  "placeholder"
> & {
  label: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
  name: string
  topLabel?: string
}

/**
 * Text field of the site's forms: the label in small capitals above the
 * field, a square field on the cream background, a show/hide toggle for
 * passwords.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type,
      name,
      label,
      touched: _touched,
      errors: _errors,
      required,
      topLabel,
      id,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null)
    const [showPassword, setShowPassword] = useState(false)
    const inputType =
      type === "password" ? (showPassword ? "text" : "password") : type
    const fieldId = id ?? name

    useImperativeHandle(ref, () => inputRef.current!)

    return (
      <div className="flex w-full flex-col font-text">
        {topLabel && (
          <span className="mb-2 font-display text-[1.05rem] text-encre">
            {topLabel}
          </span>
        )}
        <label
          htmlFor={fieldId}
          className="text-[11px] font-semibold uppercase tracking-[0.16em] text-encre-2"
        >
          {label}
          {required ? (
            <span className="ml-1 text-brique" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        <div className="relative mt-2">
          <input
            id={fieldId}
            type={inputType}
            name={name}
            required={required}
            className="h-12 w-full appearance-none border border-pierre bg-craie px-4 text-[15px] text-encre outline-none transition-colors hover:border-encre/50 focus:border-encre"
            {...props}
            ref={inputRef}
          />
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword
                  ? "Masquer le mot de passe"
                  : "Afficher le mot de passe"
              }
              className="absolute right-0 top-0 grid h-12 w-12 place-items-center text-encre-2 transition-colors hover:text-encre"
            >
              {showPassword ? <Eye /> : <EyeOff />}
            </button>
          )}
        </div>
      </div>
    )
  }
)

Input.displayName = "Input"

export default Input
