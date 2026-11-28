"use client"

import type { WineVintage } from "@lib/data/cuvees"
import { formatAbv } from "@lib/util/wine"

import { useWineSelection } from "./selection"
import SheetSection, { SheetRow } from "./sheet-section"

/** Tasting notes, strength and cellaring of the vintage being bought. */
export default function VintageNotes({
  vintages,
}: {
  vintages: WineVintage[]
}) {
  const { year } = useWineSelection()
  const vintage =
    vintages.find((candidate) => candidate.year === year) ?? vintages[0]
  if (!vintage) {
    return null
  }
  const notes = [
    { term: "Œil", text: vintage.eye },
    { term: "Nez", text: vintage.nose },
    { term: "Bouche", text: vintage.palate },
  ].filter((note) => note.text)

  return (
    <SheetSection
      id="degustation"
      title="Dégustation"
      aside={`millésime ${vintage.year}`}
    >
      <dl>
        {notes.map((note) => (
          <SheetRow key={note.term} term={note.term}>
            {note.text}
          </SheetRow>
        ))}
        {vintage.abv != null && (
          <SheetRow term="Degré">{formatAbv(vintage.abv)}</SheetRow>
        )}
        {vintage.cellaringUntil != null && (
          <SheetRow term="Garde">
            À boire jusqu&apos;en {vintage.cellaringUntil}
          </SheetRow>
        )}
      </dl>
    </SheetSection>
  )
}
