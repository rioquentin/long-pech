"use client"

import type { ComponentProps } from "react"

import Bottle from "./bottle"
import { useWineSelection } from "./selection"

/** The drawn bottle, its label showing the vintage chosen in the purchase block. */
export default function SelectedBottle(
  props: Omit<ComponentProps<typeof Bottle>, "vintage">
) {
  const { year } = useWineSelection()
  return <Bottle {...props} vintage={year} />
}
