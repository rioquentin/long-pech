/**
 * Torn-paper geometry for the hero: the photo is a print torn out by hand and
 * laid on the page. The torn piece shows the white core of the paper around
 * the image, irregularly, and casts a shadow on the page.
 *
 * The tear is procedural and deterministic. Each edge's shape comes from noise
 * keyed on the absolute screen coordinate along that edge, so when the piece
 * grows the existing tear stays in place and simply extends. Real tears run in
 * long curves broken into near-straight facets, with fine fibres only along the
 * outer edge of the paper; the corners are rounded, irregular arcs.
 */

export type Rect = { left: number; top: number; right: number; bottom: number }

/** Distance between two points of the torn outline, in px. */
const STEP = 4
/** Radius of the torn corners. */
const CORNER_RADIUS = 26
const CORNER_SEGMENTS = 10

/** Pseudo-random value in [0, 1) for an integer lattice point. */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Smooth 1D value noise in [0, 1). */
function smoothNoise(x: number, seed: number): number {
  const i = Math.floor(x)
  const f = x - i
  const a = hash(i + seed * 1013)
  const b = hash(i + 1 + seed * 1013)
  const u = f * f * (3 - 2 * f)
  return a + (b - a) * u
}

/** Piecewise-linear 1D noise in [0, 1): straight runs with sharp turns. */
function facetNoise(x: number, seed: number): number {
  const i = Math.floor(x)
  const f = x - i
  const a = hash(i + seed * 2011)
  const b = hash(i + 1 + seed * 2011)
  return a + (b - a) * f
}

/** Inward offset (px) of the image's torn edge at coordinate `x` along an edge. */
function imageEdge(x: number, seed: number): number {
  const sweep = (smoothNoise(x / 280, seed) - 0.5) * 22
  const facets = (facetNoise(x / 46, seed + 7) - 0.5) * 9
  return sweep + facets
}

/**
 * Width (px) of the white paper core showing around the image: a wide band in
 * some stretches, almost nothing in others.
 */
function coreWidth(x: number, seed: number): number {
  const exposure = smoothNoise(x / 170, seed + 3)
  return 1.5 + Math.max(0, exposure - 0.25) * 20
}

/** Fine fibres along the outer edge of the paper. */
function fibres(x: number, seed: number): number {
  return (facetNoise(x / 3, seed + 13) - 0.5) * 2
}

/** Evenly spaced values from `from` to `to` (either direction), about `STEP` apart. */
function range(from: number, to: number): number[] {
  const count = Math.max(1, Math.ceil(Math.abs(to - from) / STEP))
  return Array.from(
    { length: count + 1 },
    (_, i) => from + ((to - from) * i) / count
  )
}

type Point = [number, number]

/**
 * Torn outline around `rect`, clockwise. `inward(coordinate, seed)` gives how
 * far the outline sits inside the rectangle at each point of each edge.
 */
function tornOutline(
  rect: Rect,
  inward: (coordinate: number, seed: number) => number
): Point[] {
  const r = Math.max(
    0,
    Math.min(
      CORNER_RADIUS,
      (rect.right - rect.left) / 2,
      (rect.bottom - rect.top) / 2
    )
  )
  const points: Point[] = []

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
      const radius = Math.max(0, r - (fromOffset + (toOffset - fromOffset) * t))
      points.push([
        cx + Math.cos(angle) * radius,
        cy + Math.sin(angle) * radius,
      ])
    }
  }

  const { left: l, top: t, right: rt, bottom: b } = rect

  for (const x of range(l + r, rt - r)) {
    points.push([x, t + inward(x, 1)])
  }
  corner(rt - r, t + r, -Math.PI / 2, inward(rt - r, 1), inward(t + r, 2))
  for (const y of range(t + r, b - r)) {
    points.push([rt - inward(y, 2), y])
  }
  corner(rt - r, b - r, 0, inward(b - r, 2), inward(rt - r, 3))
  for (const x of range(rt - r, l + r)) {
    points.push([x, b - inward(x, 3)])
  }
  corner(l + r, b - r, Math.PI / 2, inward(l + r, 3), inward(b - r, 4))
  for (const y of range(b - r, t + r)) {
    points.push([l + inward(y, 4), y])
  }
  corner(l + r, t + r, Math.PI, inward(t + r, 4), inward(l + r, 1))

  return points
}

function toPolygon(points: Point[]): string {
  return `polygon(${points
    .map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`)
    .join(", ")})`
}

/**
 * CSS `clip-path` polygons for a torn print whose image roughly fills `rect`:
 * `paper` is the whole torn piece (white core included), `image` the printed
 * area inside it.
 */
export function tornPrintClips(rect: Rect): { paper: string; image: string } {
  const paper = tornOutline(
    rect,
    (x, seed) => imageEdge(x, seed) - coreWidth(x, seed) + fibres(x, seed)
  )
  const image = tornOutline(rect, imageEdge)
  return { paper: toPolygon(paper), image: toPolygon(image) }
}

/**
 * Y coordinate of the paper's top edge at `x`, for a print whose image starts
 * at `imageTop`. Valid away from the rounded corners. Used to sit things on the
 * torn edge.
 */
export function tornPaperTopAt(x: number, imageTop: number): number {
  return imageTop + imageEdge(x, 1) - coreWidth(x, 1) + fibres(x, 1)
}
