import type { WineColor } from "@lib/data/cuvees"

/**
 * Glass, capsule and wine tint of each style. Reds and sparkling wines come in
 * dark green glass; rosés and whites in clear glass that shows the wine.
 */
const BOTTLE_STYLES: Record<
  WineColor,
  { glass: string; capsule: string; capsuleDepth: number }
> = {
  red: { glass: "#26301f", capsule: "#6b1e29", capsuleDepth: 112 },
  rose: { glass: "#e9bdb3", capsule: "#efe7d8", capsuleDepth: 112 },
  white_dry: { glass: "#d8cd92", capsule: "#c4ad72", capsuleDepth: 112 },
  white_sweet: { glass: "#c3953b", capsule: "#7e5219", capsuleDepth: 112 },
  sparkling: { glass: "#2f3b27", capsule: "#b4955a", capsuleDepth: 172 },
}

/** Burgundy-shaped bottle, the shape used in Gaillac (viewBox 200 × 600). */
const BOTTLE_PATH =
  "M86 34 L86 168 C86 236 34 262 34 330 L34 554 Q34 570 50 570 L150 570 Q166 570 166 554 L166 330 C166 262 114 236 114 168 L114 34 Z"

/** Characters that fit on one line of the label at the smaller size. */
const LABEL_LINE_LENGTH = 12

/** Splits a long name into balanced lines, at word boundaries. */
function labelLines(name: string): string[] {
  if (name.length <= LABEL_LINE_LENGTH) {
    return [name]
  }
  const words = name.split(" ")
  const count = Math.ceil(name.length / LABEL_LINE_LENGTH)
  const target = name.length / count
  const lines: string[] = []
  let current = ""
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (current && candidate.length > target + 2 && lines.length < count - 1) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  return [...lines, current]
}

/**
 * Drawn bottle standing in for the photo until the domain's bottle shots
 * exist: glass and capsule in the wine's colours, a plain cream label with
 * the cuvée's name.
 */
export default function Bottle({
  color,
  name,
  vintage,
  appellation,
  className,
}: {
  color: WineColor
  name: string
  vintage: number | null
  appellation: string | null
  className?: string
}) {
  const style = BOTTLE_STYLES[color]
  const id = `bottle-${color}`
  const lines = labelLines(name)
  const nameSize = lines.length > 1 ? 13 : name.length > 9 ? 14 : 17
  // The name block stays centred on the label whatever its number of lines.
  const firstLineY = 446 - ((lines.length - 1) * nameSize * 1.15) / 2

  return (
    <svg
      viewBox="0 0 200 600"
      role="img"
      aria-label={`Illustration de la bouteille ${name}`}
      className={className}
    >
      <defs>
        <clipPath id={`${id}-shape`}>
          <path d={BOTTLE_PATH} />
          <rect x="82" y="20" width="36" height="17" rx="3" />
        </clipPath>
        <linearGradient id={`${id}-volume`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.22" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000" stopOpacity="0.34" />
        </linearGradient>
        <filter
          id={`${id}-shadow`}
          x="-20%"
          y="-200%"
          width="140%"
          height="500%"
        >
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <ellipse
        cx="100"
        cy="572"
        rx="74"
        ry="7"
        fill="#1d2a3a"
        opacity="0.22"
        filter={`url(#${id}-shadow)`}
      />

      <g clipPath={`url(#${id}-shape)`}>
        <rect width="200" height="600" fill={style.glass} />
        <rect width="200" height={style.capsuleDepth} fill={style.capsule} />
        <rect
          y={style.capsuleDepth - 6}
          width="200"
          height="3"
          fill="#000"
          opacity="0.12"
        />
        <rect width="200" height="600" fill={`url(#${id}-volume)`} />
        {/* Light catching the glass. */}
        <rect
          x="48"
          y="342"
          width="7"
          height="200"
          rx="3.5"
          fill="#fff"
          opacity="0.2"
        />
        <rect
          x="92"
          y="46"
          width="3.5"
          height="104"
          rx="1.75"
          fill="#fff"
          opacity="0.18"
        />
      </g>

      <g>
        <rect x="46" y="372" width="108" height="136" fill="#f6f1e6" />
        <rect
          x="51"
          y="377"
          width="98"
          height="126"
          fill="none"
          stroke="#1d2a3a"
          strokeOpacity="0.35"
          strokeWidth="0.6"
        />
        <text
          x="100"
          y="400"
          textAnchor="middle"
          fill="#4a5566"
          style={{
            fontFamily: "var(--font-text)",
            fontSize: 5.2,
            letterSpacing: 1.4,
          }}
        >
          DOMAINE DE LONG-PECH
        </text>
        <line
          x1="88"
          x2="112"
          y1="411"
          y2="411"
          stroke="#a3432c"
          strokeWidth="0.7"
        />
        <text
          x="100"
          y={firstLineY}
          textAnchor="middle"
          fill="#1d2a3a"
          style={{ fontFamily: "var(--font-display)", fontSize: nameSize }}
        >
          {lines.map((line, index) => (
            <tspan key={line} x="100" dy={index === 0 ? 0 : nameSize * 1.15}>
              {line}
            </tspan>
          ))}
        </text>
        {vintage && (
          <text
            x="100"
            y="469"
            textAnchor="middle"
            fill="#1d2a3a"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 9,
              fontStyle: "italic",
            }}
          >
            {vintage}
          </text>
        )}
        {appellation && (
          <text
            x="100"
            y="492"
            textAnchor="middle"
            fill="#4a5566"
            style={{
              fontFamily: "var(--font-text)",
              fontSize: 4.6,
              letterSpacing: 1.1,
            }}
          >
            {appellation.toUpperCase()}
          </text>
        )}
      </g>
    </svg>
  )
}
