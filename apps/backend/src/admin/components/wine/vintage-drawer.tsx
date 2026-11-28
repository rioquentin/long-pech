import { Button, Drawer, Input, Label, Textarea, toast } from "@medusajs/ui"
import { useState, type FormEvent } from "react"

import type { AdminWineVintage } from "../../../modules/wine/types/http"
import {
  optionalNumber,
  optionalText,
  type VintagePayload,
} from "../../lib/wine-api"

/** Same rules as the API, with plain French messages. */
function validateVintage(payload: VintagePayload): string | null {
  if (!Number.isInteger(payload.year) || payload.year < 1900 || payload.year > 2100) {
    return "L'année du millésime doit être une année à quatre chiffres (par exemple 2022)."
  }
  if (payload.abv !== null && (payload.abv < 0 || payload.abv > 25)) {
    return "Le degré doit être compris entre 0 et 25 % vol."
  }
  if (
    payload.cellaring_until !== null &&
    (!Number.isInteger(payload.cellaring_until) ||
      payload.cellaring_until < payload.year)
  ) {
    return "« À boire jusqu'en » doit être une année, postérieure au millésime."
  }
  return null
}

/** Create or edit a vintage: year, degree, cellaring, tasting notes. */
export const VintageDrawer = ({
  open,
  vintage,
  saving,
  onOpenChange,
  onSave,
}: {
  open: boolean
  /** The vintage to edit, or null to create one. */
  vintage: AdminWineVintage | null
  saving: boolean
  onOpenChange: (open: boolean) => void
  onSave: (payload: VintagePayload) => void
}) => {
  const [year, setYear] = useState(
    vintage?.year.toString() ?? String(new Date().getFullYear() - 1)
  )
  const [abv, setAbv] = useState(
    vintage?.abv != null ? vintage.abv.toLocaleString("fr-FR") : ""
  )
  const [cellaring, setCellaring] = useState(
    vintage?.cellaring_until?.toString() ?? ""
  )
  const [eye, setEye] = useState(vintage?.tasting_eye ?? "")
  const [nose, setNose] = useState(vintage?.tasting_nose ?? "")
  const [palate, setPalate] = useState(vintage?.tasting_palate ?? "")

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const payload: VintagePayload = {
      year: optionalNumber(year) ?? 0,
      abv: optionalNumber(abv),
      cellaring_until: optionalNumber(cellaring),
      tasting_eye: optionalText(eye),
      tasting_nose: optionalText(nose),
      tasting_palate: optionalText(palate),
    }
    const problem = validateVintage(payload)
    if (problem) {
      toast.error(problem)
      return
    }
    onSave(payload)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <Drawer.Content>
        <form onSubmit={submit} className="flex h-full flex-col">
          <Drawer.Header>
            <Drawer.Title>
              {vintage ? `Millésime ${vintage.year}` : "Nouveau millésime"}
            </Drawer.Title>
          </Drawer.Header>
          <Drawer.Body className="flex flex-col gap-y-4 overflow-y-auto">
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-y-2">
                <Label size="small" weight="plus">
                  Année
                </Label>
                <Input
                  inputMode="numeric"
                  value={year}
                  onChange={(event) => setYear(event.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-y-2">
                <Label size="small" weight="plus">
                  Degré (% vol.)
                </Label>
                <Input
                  inputMode="decimal"
                  value={abv}
                  onChange={(event) => setAbv(event.target.value)}
                />
              </div>
              <div className="flex flex-col gap-y-2">
                <Label size="small" weight="plus">
                  À boire jusqu'en
                </Label>
                <Input
                  inputMode="numeric"
                  value={cellaring}
                  onChange={(event) => setCellaring(event.target.value)}
                />
              </div>
            </div>
            {(
              [
                ["Œil", eye, setEye],
                ["Nez", nose, setNose],
                ["Bouche", palate, setPalate],
              ] as const
            ).map(([label, value, setValue]) => (
              <div key={label} className="flex flex-col gap-y-2">
                <Label size="small" weight="plus">
                  Dégustation : {label.toLowerCase()}
                </Label>
                <Textarea
                  rows={3}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                />
              </div>
            ))}
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close asChild>
              <Button type="button" variant="secondary" size="small">
                Annuler
              </Button>
            </Drawer.Close>
            <Button type="submit" size="small" isLoading={saving}>
              Enregistrer
            </Button>
          </Drawer.Footer>
        </form>
      </Drawer.Content>
    </Drawer>
  )
}
