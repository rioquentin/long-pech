import { ridgeElevationAt } from "@modules/layout/components/ridge-line/geometry"

/** Number of segments used to draw the ridge along the top edge of the window. */
const RIDGE_SEGMENTS = 80

export type Insets = {
  top: number
  right: number
  bottom: number
  left: number
}

/**
 * `clip-path` polygon for a rectangular window whose top edge follows the
 * Long Pech ridge. All values in px, relative to the clipped element.
 *
 * @param width - Width of the clipped element.
 * @param height - Height of the clipped element.
 * @param insets - Distance of each side of the window from the element's edges.
 * @param ridgeAmplitude - Height of the ridge relief on the top edge (0 = straight).
 */
export function ridgeWindowPolygon(
  width: number,
  height: number,
  insets: Insets,
  ridgeAmplitude: number
): string {
  const left = insets.left
  const right = width - insets.right
  const bottom = height - insets.bottom
  const points: string[] = []

  for (let i = 0; i <= RIDGE_SEGMENTS; i++) {
    const t = i / RIDGE_SEGMENTS
    const x = left + (right - left) * t
    const y = insets.top + (1 - ridgeElevationAt(t)) * ridgeAmplitude
    points.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`)
  }
  points.push(`${right.toFixed(1)}px ${bottom.toFixed(1)}px`)
  points.push(`${left.toFixed(1)}px ${bottom.toFixed(1)}px`)

  return `polygon(${points.join(", ")})`
}

/**
 * Static version for fluid layouts: the ridge runs along the top of the
 * element, `ridgeAmplitude` px high, and the rest of the element is kept.
 */
export function ridgeTopPolygon(ridgeAmplitude: number): string {
  const points: string[] = []
  for (let i = 0; i <= RIDGE_SEGMENTS; i++) {
    const t = i / RIDGE_SEGMENTS
    const y = (1 - ridgeElevationAt(t)) * ridgeAmplitude
    points.push(`${(t * 100).toFixed(2)}% ${y.toFixed(1)}px`)
  }
  points.push("100% 100%", "0% 100%")
  return `polygon(${points.join(", ")})`
}
