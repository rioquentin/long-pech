"use client"

import { useSyncExternalStore } from "react"

const QUERY = "(prefers-reduced-motion: reduce)"

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

/**
 * Whether the visitor asked for reduced motion, safe to use during rendering.
 *
 * Motion's `useReducedMotion` reads the preference on the very first client
 * render, which the server cannot know: with reduced motion on, the client
 * HTML differs from the server's and React reports a hydration error. Here the
 * hydration render uses the server value (false), then React re-renders with
 * the real preference right away, and on every change.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  )
}
