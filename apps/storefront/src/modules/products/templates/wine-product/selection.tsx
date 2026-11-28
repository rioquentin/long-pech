"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

type WineSelection = {
  /** Vintage year of the variant chosen in the purchase block. */
  year: number | null
  setYear: (year: number | null) => void
}

const WineSelectionContext = createContext<WineSelection | null>(null)

/**
 * Shares the chosen vintage between the purchase block and the tasting notes,
 * which follow the vintage being bought.
 */
export function WineSelectionProvider({
  initialYear,
  children,
}: {
  initialYear: number | null
  children: ReactNode
}) {
  const [year, setYear] = useState(initialYear)
  return (
    <WineSelectionContext.Provider value={{ year, setYear }}>
      {children}
    </WineSelectionContext.Provider>
  )
}

export function useWineSelection(): WineSelection {
  const selection = useContext(WineSelectionContext)
  if (!selection) {
    throw new Error(
      "useWineSelection must be used inside WineSelectionProvider"
    )
  }
  return selection
}
