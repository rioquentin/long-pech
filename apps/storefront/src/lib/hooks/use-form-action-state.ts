"use client"

import { FormEvent, startTransition, useActionState } from "react"

type Action<State> = (
  state: Awaited<State>,
  formData: FormData
) => Promise<Awaited<State>>

/**
 * `useActionState` that keeps what the visitor typed. React empties a form
 * once its `action` has run: after a refused sign-in, the e-mail would have
 * to be typed again. With JavaScript, `onSubmit` sends the form itself, which
 * skips that reset; without it, the `action` still works (and the page
 * reloads anyway).
 *
 *   <form action={formAction} onSubmit={onSubmit}>
 */
export function useFormActionState<State>(
  action: Action<State>,
  initialState: Awaited<State>
) {
  const [state, formAction, pending] = useActionState(action, initialState)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(() => formAction(formData))
  }

  return [state, formAction, onSubmit, pending] as const
}
