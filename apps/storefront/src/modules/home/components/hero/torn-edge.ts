/**
 * Torn-paper geometry for the hero window: the page looks torn open to reveal
 * the photo underneath.
 *
 * The tear is procedural and deterministic: each edge's jaggedness comes from
 * value noise keyed on the absolute screen coordinate along that edge, so when
 * the window grows the existing tear stays in place and simply extends. The
 * corners are rounded, irregular arcs, as a real torn hole has no sharp angle.
 */

export type Rect = { left: number; top: number; right: number; bottom: number }

/** Distance between two points of the torn outline, in px. */
const STEP = 3
/** Radius of the torn corners. */
const CORNER_RADIUS = 18
const CORNER_SEGMENTS = 10
/** How far the paper sheet extends past the viewport, so its outer edge never shows. */
const BLEED = 80

/** Pseudo-random value in [0, 1) for an integer lattice point. */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Smooth 1D value noise in [0, 1). */
function valueNoise(x: number, seed: number): number {
  const i = Math.floor(x)
  const f = x - i
  const a = hash(i + seed * 1013)
  const b = hash(i + 1 + seed * 1013)
  const u = f * f * (3 - 2 * f)
  return a + (b - a) * u
}

/**
 * Inward offset (px) of the torn edge at coordinate `x` along an edge: a slow
 * meander, a ragged mid-frequency, and small sharp teeth.
 */
function surfaceOffset(x: number, seed: number): number {
  const meander = (valueNoise(x / 110, seed) - 0.5) * 12
  const ragged = (valueNoise(x / 24, seed + 7) - 0.5) * 6
  const teeth = (hash(Math.round(x / STEP) + seed * 31) - 0.5) * 2.5
  return meander + ragged + teeth
}

/**
 * Extra inward offset of the paper's white core: a few px wide, much more
 * fibrous than the surface edge.
 */
function coreOffset(x: number, seed: number): number {
  const width = 2.5 + valueNoise(x / 16, seed + 3) * 6
  const fibres = hash(Math.round(x / STEP) + seed * 57) * 3.5
  return width + fibres
}

/** Evenly spaced values from `from` to `to` (either direction), about `STEP` apart. */
function range(from: number, to: number): number[] {
  const count = Math.max(1, Math.ceil(Math.abs(to - from) / STEP))
  return Array.from(
    { length: count + 1 },
    (_, i) => from + ((to - from) * i) / count
  )
}

/**
 * Outline of the hole, clockwise, as a closed SVG subpath. With `withCore`,
 * the outline is pushed further inside the hole by the core width, which gives
 * the edge of the white core.
 */
function holeOutline(rect: Rect, withCore: boolean): string {
  const r = Math.max(
    0,
    Math.min(
      CORNER_RADIUS,
      (rect.right - rect.left) / 2,
      (rect.bottom - rect.top) / 2
    )
  )
  const inward = (coordinate: number, seed: number) =>
    surfaceOffset(coordinate, seed) +
    (withCore ? coreOffset(coordinate, seed) : 0)

  const points: string[] = []
  const add = (x: number, y: number) =>
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`)

  /** Arc around a corner centre, blending the offsets of the two edges it joins. */
  const corner = (
    cx: number,
    cy: number,
    fromAngle: number,
    fromOffset: number,
    toOffset: number
  ) => {
    for (let i = 1; i < CORNER_SEGMENTS; i++) {
      const t = i / CORNER_SEGMENTS
      const angle = fromAngle + (Math.PI / 2) * t
      const offset = fromOffset + (toOffset - fromOffset) * t
      const radius = Math.max(0, r - offset)
      add(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius)
    }
  }

  const { left: l, top: t, right: rt, bottom: b } = rect

  // Top edge, left to right (seed 1), then top-right corner.
  for (const x of range(l + r, rt - r)) {
    add(x, t + inward(x, 1))
  }
  corner(rt - r, t + r, -Math.PI / 2, inward(rt - r, 1), inward(t + r, 2))
  // Right edge, top to bottom (seed 2), then bottom-right corner.
  for (const y of range(t + r, b - r)) {
    add(rt - inward(y, 2), y)
  }
  corner(rt - r, b - r, 0, inward(b - r, 2), inward(rt - r, 3))
  // Bottom edge, right to left (seed 3), then bottom-left corner.
  for (const x of range(rt - r, l + r)) {
    add(x, b - inward(x, 3))
  }
  corner(l + r, b - r, Math.PI / 2, inward(l + r, 3), inward(b - r, 4))
  // Left edge, bottom to top (seed 4), then top-left corner.
  for (const y of range(b - r, t + r)) {
    add(l + inward(y, 4), y)
  }
  corner(l + r, t + r, Math.PI, inward(t + r, 4), inward(l + r, 1))

  return `M${points.join("L")}Z`
}

/**
 * SVG paths for a sheet of paper covering a `width` x `height` area with a torn
 * hole at `hole`. Draw `core` (white) under `sheet` (the page colour), both with
 * `fill-rule="evenodd"`.
 */
export function tornSheetPaths(
  width: number,
  height: number,
  hole: Rect
): { sheet: string; core: string } {
  const right = width + BLEED
  const bottom = height + BLEED
  const outer = `M${-BLEED},${-BLEED}H${right}V${bottom}H${-BLEED}Z`
  return {
    sheet: `${outer}${holeOutline(hole, false)}`,
    core: `${outer}${holeOutline(hole, true)}`,
  }
}
