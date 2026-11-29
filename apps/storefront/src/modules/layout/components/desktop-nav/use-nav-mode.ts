"use client"

import { useMotionValueEvent, useScroll } from "motion/react"
import { useState } from "react"

/**
 * - `full`: at the top of the page, the whole bar.
 * - `hidden`: scrolling down, the bar gets out of the way.
 * - `floating`: scrolling back up, the whole bar over a translucent background.
 */
export type NavMode = "full" | "floating" | "hidden"

/** Below this scroll offset the full bar is always shown. */
const TOP_ZONE = 24
/** The bar only hides once the page has scrolled past this offset. */
const HIDE_AFTER = 160
/** Minimum scroll step (px) that counts as an intentional direction change. */
const DOWN_TOLERANCE = 4
const UP_TOLERANCE = 10

/** Returns the current mode and a function that brings a hidden bar back (e.g. on keyboard focus). */
export function useNavMode(): [NavMode, () => void] {
  const { scrollY } = useScroll()
  const [mode, setMode] = useState<NavMode>("full")

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? current
    const delta = current - previous

    if (current <= TOP_ZONE) {
      setMode("full")
    } else if (delta > DOWN_TOLERANCE && current > HIDE_AFTER) {
      setMode("hidden")
    } else if (delta < -UP_TOLERANCE) {
      setMode("floating")
    }
  })

  const reveal = () =>
    setMode((current) => (current === "hidden" ? "floating" : current))

  return [mode, reveal]
}
