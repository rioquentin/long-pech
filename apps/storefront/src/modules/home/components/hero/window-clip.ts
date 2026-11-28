import { ridgeElevationAt } from "@modules/layout/components/ridge-line/geometry"

/** Number of segments used to draw the ridge. */
const RIDGE_SEGMENTS = 80

/**
 * At large sizes the small bumps of the real profile read as ripples. The
 * horizon keeps the hill's silhouette by averaging the elevation over a window
 * of +/- `DEFAULT_SMOOTHING` of the width.
 */
const DEFAULT_SMOOTHING = 0.06
const SMOOTHING_SAMPLES = 12

function smoothedElevationAt(t: number, radius: number): number {
  if (radius <= 0) {
    return ridgeElevationAt(t)
  }
  let sum = 0
  for (let k = -SMOOTHING_SAMPLES; k <= SMOOTHING_SAMPLES; k++) {
    sum += ridgeElevationAt(t + (k / SMOOTHING_SAMPLES) * radius)
  }
  return sum / (SMOOTHING_SAMPLES * 2 + 1)
}

export type Insets = {
  top: number
  right: number
  bottom: number
  left: number
}

/** `clip-path` for a rectangular window, each side `insets` px from the element's edges. */
export function windowInsetClip(insets: Insets): string {
  const sides = [insets.top, insets.right, insets.bottom, insets.left]
  return `inset(${sides.map((side) => `${side.toFixed(1)}px`).join(" ")})`
}

/**
 * `clip-path` whose top edge follows the Long Pech ridge, `ridgeAmplitude` px
 * high, keeping everything below it. Used for the horizon that rises at the
 * bottom of the hero.
 */
export function ridgeTopPolygon(
  ridgeAmplitude: number,
  smoothing = DEFAULT_SMOOTHING
): string {
  const points: string[] = []
  for (let i = 0; i <= RIDGE_SEGMENTS; i++) {
    const t = i / RIDGE_SEGMENTS
    const y = (1 - smoothedElevationAt(t, smoothing)) * ridgeAmplitude
    points.push(`${(t * 100).toFixed(2)}% ${y.toFixed(1)}px`)
  }
  points.push("100% 100%", "0% 100%")
  return `polygon(${points.join(", ")})`
}
