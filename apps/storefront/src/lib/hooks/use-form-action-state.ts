"use client"

import { useActionState } from "react"

type Action<State> = (
  state: Awaited<State>,
  formData: FormData
) => Promise<Awaited<State>>

/**
 * `useActionState` that keeps what the visitor typed. React empties a form
 * once its action has run: after a refused sign-in, the e-mail would have to
 * be typed again. Fields get the last submitted values as `defaultValue`,
 * which the reset puts back. Passwords are never kept.
 */
export function useFormActionState<State>(
  action: Action<State>,
  initialState: Awaited<State>
) {
  const [result, formAction] = useActionState(
    async (
      previous: { state: Awaited<State>; values: Record<string, string> },
      formData: FormData
    ) => {
      const values: Record<string, string> = {}
      formData.forEach((value, key) => {
        if (typeof value === "string" && !key.includes("password")) {
          values[key] = value
        }
      })
      return { state: await action(previous.state, formData), values }
    },
    { state: initialState, values: {} }
  )
  return [result.state, formAction, result.values] as const
}
