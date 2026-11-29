import { VISIT_MAP } from "./map-data"

type Anchor = "start" | "end"

/** Where each place's name sits relative to its dot. */
const LABELS: Record<string, { dx: number; dy: number; anchor: Anchor }> = {
  Toulouse: { dx: 16, dy: 10, anchor: "start" },
  Albi: { dx: 14, dy: 40, anchor: "start" },
  Montauban: { dx: 16, dy: 10, anchor: "start" },
  Gaillac: { dx: 0, dy: -16, anchor: "start" },
  "Lisle-sur-Tarn": { dx: 12, dy: 24, anchor: "start" },
}

/**
 * Where the distance sits along each route, from the city (0) to the domain
 * (1), chosen to clear the towns and the river names.
 */
const ROUTE_LABEL_AT: Record<string, number> = {
  Toulouse: 0.3,
  Albi: 0.22,
  Montauban: 0.5,
}

/**
 * Access map of the domain: the Tarn and the Garonne (real IGN data), the
 * three cities around with the road distance and time to the domain, and the
 * nearby towns. Routes are drawn straight; their figures are by road.
 */
export default function VisitMap() {
  const { width, height, domain, cities, towns, rivers } = VISIT_MAP

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="block h-auto w-full overflow-visible"
      role="img"
      aria-label={`Carte d'accès : ${cities
        .map((city) => `${city.name} à ${city.km} km, ${city.minutes} min`)
        .join(" ; ")}.`}
    >
      {rivers.map((river) => (
        <g key={river.name}>
          <path
            d={river.d}
            fill="none"
            stroke="#7a909f"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={river.label.x}
            y={river.label.y}
            className="fill-[#5f7584] font-display italic"
            fontSize={24}
          >
            {river.name === "Tarn" ? "Le Tarn" : "La Garonne"}
          </text>
        </g>
      ))}

      {cities.map((city) => {
        const x =
          city.x + (domain.x - city.x) * (ROUTE_LABEL_AT[city.name] ?? 0.5)
        const y =
          city.y + (domain.y - city.y) * (ROUTE_LABEL_AT[city.name] ?? 0.5)
        const text = `${city.km} km · ${city.minutes} min`
        const boxWidth = text.length * 10.5 + 28
        return (
          <g key={`route-${city.name}`}>
            <line
              x1={city.x}
              y1={city.y}
              x2={domain.x}
              y2={domain.y}
              stroke="#1d2a3a"
              strokeOpacity={0.55}
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray="0.1 9"
            />
            <rect
              x={x - boxWidth / 2}
              y={y - 19}
              width={boxWidth}
              height={38}
              rx={19}
              className="fill-calcaire"
              stroke="#1d2a3a"
              strokeOpacity={0.25}
            />
            <text
              x={x}
              y={y + 6}
              textAnchor="middle"
              className="fill-encre font-text"
              fontSize={17}
              fontWeight={600}
            >
              {text}
            </text>
          </g>
        )
      })}

      {towns.map((town) => {
        const label = LABELS[town.name]
        return (
          <g key={town.name}>
            <circle
              cx={town.x}
              cy={town.y}
              r={5}
              className="fill-calcaire"
              stroke="#4a5566"
              strokeWidth={1.6}
            />
            <text
              x={town.x + label.dx}
              y={town.y + label.dy}
              textAnchor={label.anchor}
              className="fill-encre-2 font-text"
              fontSize={19}
            >
              {town.name}
            </text>
          </g>
        )
      })}

      {cities.map((city) => {
        const label = LABELS[city.name]
        return (
          <g key={city.name}>
            <circle cx={city.x} cy={city.y} r={8} className="fill-encre" />
            <text
              x={city.x + label.dx}
              y={city.y + label.dy}
              textAnchor={label.anchor}
              className="fill-encre font-display"
              fontSize={32}
            >
              {city.name}
            </text>
          </g>
        )
      })}

      {/* The domain. */}
      <g>
        <circle cx={domain.x} cy={domain.y} r={26} className="fill-brique/15" />
        <circle cx={domain.x} cy={domain.y} r={10} className="fill-brique" />
        <text
          x={domain.x - 20}
          y={domain.y - 32}
          textAnchor="end"
          className="fill-encre font-text"
          fontSize={22}
          fontWeight={700}
          letterSpacing={3.5}
        >
          LE DOMAINE
        </text>
      </g>

      {/* North arrow. */}
      <g className="fill-encre-2" transform={`translate(${width - 40} 330)`}>
        <path d="M0,-30 L9,0 L0,-7 L-9,0 Z" />
        <text
          y={30}
          textAnchor="middle"
          className="font-text"
          fontSize={20}
          fontWeight={700}
        >
          N
        </text>
      </g>
    </svg>
  )
}
