import { RIDGE_DOMAIN_INDEX, RIDGE_PROFILE } from "./ridge-profile"

/** Height of the ridge band, in CSS pixels. */
export const RIDGE_HEIGHT = 14

// Vertical room kept above and below the line so the stroke and marker never clip.
const PADDING_TOP = 2
const PADDING_BOTTOM = 2

/** Horizontal position of the domain on the ridge, as a fraction of the width. */
export const DOMAIN_FRACTION = RIDGE_DOMAIN_INDEX / (RIDGE_PROFILE.length - 1)

/** Normalised elevation (0 to 1) at a horizontal fraction, linearly interpolated. */
export function ridgeElevationAt(fraction: number): number {
  const clamped = Math.min(1, Math.max(0, fraction))
  const position = clamped * (RIDGE_PROFILE.length - 1)
  const index = Math.floor(position)
  const next = Math.min(index + 1, RIDGE_PROFILE.length - 1)
  const t = position - index
  return RIDGE_PROFILE[index] * (1 - t) + RIDGE_PROFILE[next] * t
}

/** Y coordinate (px from the top of the band) of the ridge at a horizontal fraction. */
export function ridgeYAt(fraction: number): number {
  const usable = RIDGE_HEIGHT - PADDING_TOP - PADDING_BOTTOM
  return PADDING_TOP + (1 - ridgeElevationAt(fraction)) * usable
}

/** SVG path of the ridge for a band of the given pixel width. */
export function ridgePath(width: number): string {
  const last = RIDGE_PROFILE.length - 1
  return RIDGE_PROFILE.map((_, i) => {
    const x = (i / last) * width
    const y = ridgeYAt(i / last)
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(2)}`
  }).join(" ")
}

/**
 * CSS `clip-path` that keeps everything above the ridge, so a background can
 * end exactly on the line instead of on a straight edge.
 */
export function ridgeClipPath(width: number): string {
  const last = RIDGE_PROFILE.length - 1
  const ridge = RIDGE_PROFILE.map((_, i) => {
    const index = last - i
    const x = (index / last) * width
    return `${x.toFixed(1)}px ${ridgeYAt(index / last).toFixed(2)}px`
  })
  return `polygon(0px 0px, ${width.toFixed(1)}px 0px, ${ridge.join(", ")})`
}
