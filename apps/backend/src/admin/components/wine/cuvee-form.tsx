import {
  Button,
  Input,
  Label,
  Select,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useState, type FormEvent } from "react"

import {
  WINE_COLOR_LABELS,
  WINE_COLORS,
  type WineColor,
} from "../../../modules/wine/constants"
import type { AdminWineCuvee } from "../../../modules/wine/types/http"
import {
  optionalNumber,
  optionalText,
  type CuveePayload,
} from "../../lib/wine-api"

type GrapeRow = { key: number; variety: string; percentage: string }

const isWineColor = (value: string): value is WineColor =>
  (WINE_COLORS as readonly string[]).includes(value)

const isTemperature = (value: number | null) =>
  value === null || (Number.isInteger(value) && value >= 0 && value <= 25)

/**
 * Checks the form before sending it, with plain French messages (the API
 * validates the same rules, but its messages are technical).
 */
function validateCuvee(payload: CuveePayload): string | null {
  if (!payload.appellation) {
    return "Indiquez l'appellation."
  }
  const badGrape = payload.grapes.find(
    (grape) =>
      grape.percentage !== null &&
      (!Number.isInteger(grape.percentage) ||
        grape.percentage < 0 ||
        grape.percentage > 100)
  )
  if (badGrape) {
    return `Le pourcentage de « ${badGrape.variety} » doit être un nombre entier entre 0 et 100.`
  }
  const total = payload.grapes.reduce(
    (sum, grape) => sum + (grape.percentage ?? 0),
    0
  )
  if (total > 100) {
    return `Les pourcentages des cépages font ${total} % : ils ne doivent pas dépasser 100 %.`
  }
  const { serving_temperature_min: min, serving_temperature_max: max } = payload
  if (!isTemperature(min) || !isTemperature(max)) {
    return "Les températures de service sont des nombres entiers entre 0 et 25 °C."
  }
  if (min !== null && max !== null && min > max) {
    return "La température de service minimale dépasse la maximale."
  }
  return null
}

let nextGrapeKey = 0
const grapeRow = (variety = "", percentage = ""): GrapeRow => ({
  key: nextGrapeKey++,
  variety,
  percentage,
})

/** Cuvée fields: colour, appellation, grape blend, serving, food pairings. */
export const CuveeForm = ({
  cuvee,
  saving,
  onSave,
}: {
  cuvee: AdminWineCuvee | null
  saving: boolean
  onSave: (payload: CuveePayload) => void
}) => {
  const [color, setColor] = useState<WineColor>(cuvee?.color ?? "red")
  const [appellation, setAppellation] = useState(cuvee?.appellation ?? "Gaillac")
  const [mention, setMention] = useState(cuvee?.mention ?? "")
  const [temperatureMin, setTemperatureMin] = useState(
    cuvee?.serving_temperature_min?.toString() ?? ""
  )
  const [temperatureMax, setTemperatureMax] = useState(
    cuvee?.serving_temperature_max?.toString() ?? ""
  )
  const [pairings, setPairings] = useState(
    (cuvee?.food_pairings ?? []).join("\n")
  )
  const [grapes, setGrapes] = useState<GrapeRow[]>(
    cuvee?.grapes.length
      ? cuvee.grapes.map((grape) =>
          grapeRow(grape.variety, grape.percentage?.toString() ?? "")
        )
      : [grapeRow()]
  )

  const updateGrape = (key: number, patch: Partial<GrapeRow>) =>
    setGrapes((rows) =>
      rows.map((row) => (row.key === key ? { ...row, ...patch } : row))
    )

  const total = grapes.reduce(
    (sum, row) => sum + (optionalNumber(row.percentage) ?? 0),
    0
  )

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const payload: CuveePayload = {
      color,
      appellation: appellation.trim(),
      mention: optionalText(mention),
      serving_temperature_min: optionalNumber(temperatureMin),
      serving_temperature_max: optionalNumber(temperatureMax),
      food_pairings: pairings
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      grapes: grapes
        .filter((row) => row.variety.trim())
        .map((row) => ({
          variety: row.variety.trim(),
          percentage: optionalNumber(row.percentage),
        })),
    }
    const problem = validateCuvee(payload)
    if (problem) {
      toast.error(problem)
      return
    }
    onSave(payload)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-y-6 px-6 py-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-y-2">
          <Label size="small" weight="plus">
            Couleur
          </Label>
          <Select
            value={color}
            onValueChange={(value) => {
              if (isWineColor(value)) {
                setColor(value)
              }
            }}
          >
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              {WINE_COLORS.map((value) => (
                <Select.Item key={value} value={value}>
                  {WINE_COLOR_LABELS[value]}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
        <div className="flex flex-col gap-y-2">
          <Label size="small" weight="plus">
            Appellation
          </Label>
          <Input
            value={appellation}
            onChange={(event) => setAppellation(event.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-y-2">
          <Label size="small" weight="plus">
            Mention (facultatif)
          </Label>
          <Input
            value={mention}
            placeholder="Premières côtes, Doux…"
            onChange={(event) => setMention(event.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-y-2">
        <div className="flex items-baseline justify-between">
          <Label size="small" weight="plus">
            Cépages
          </Label>
          <Text size="small" className={total > 100 ? "text-ui-fg-error" : "text-ui-fg-subtle"}>
            Total : {total} %
          </Text>
        </div>
        {grapes.map((row) => (
          <div key={row.key} className="flex items-center gap-x-2">
            <Input
              className="flex-1"
              placeholder="Cépage"
              value={row.variety}
              onChange={(event) => updateGrape(row.key, { variety: event.target.value })}
            />
            <Input
              className="w-24"
              placeholder="%"
              inputMode="numeric"
              value={row.percentage}
              onChange={(event) => updateGrape(row.key, { percentage: event.target.value })}
            />
            <Button
              type="button"
              variant="transparent"
              size="small"
              onClick={() =>
                setGrapes((rows) =>
                  rows.length > 1 ? rows.filter((r) => r.key !== row.key) : [grapeRow()]
                )
              }
            >
              Retirer
            </Button>
          </div>
        ))}
        <div>
          <Button
            type="button"
            variant="secondary"
            size="small"
            onClick={() => setGrapes((rows) => [...rows, grapeRow()])}
          >
            Ajouter un cépage
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-y-2">
          <Label size="small" weight="plus">
            Service, de (°C)
          </Label>
          <Input
            inputMode="numeric"
            value={temperatureMin}
            onChange={(event) => setTemperatureMin(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-y-2">
          <Label size="small" weight="plus">
            à (°C)
          </Label>
          <Input
            inputMode="numeric"
            value={temperatureMax}
            onChange={(event) => setTemperatureMax(event.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-y-2">
        <Label size="small" weight="plus">
          Accords mets-vins (un par ligne)
        </Label>
        <Textarea
          rows={3}
          value={pairings}
          onChange={(event) => setPairings(event.target.value)}
        />
        <Text size="xsmall" className="text-ui-fg-subtle">
          Loi Évin : décrire le plat, jamais une fête ou un moment festif.
        </Text>
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="small" isLoading={saving}>
          {cuvee ? "Enregistrer la cuvée" : "Créer la fiche vin"}
        </Button>
      </div>
    </form>
  )
}
