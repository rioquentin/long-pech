/** Shades of ink for the blend's segments, largest share first. */
const SEGMENT_OPACITY = [1, 0.62, 0.38, 0.22, 0.12]

/**
 * The blend as a proportion bar with its legend. Without percentages, only
 * the list of grapes is shown.
 */
export default function GrapeBlend({
  grapes,
}: {
  grapes: { variety: string; percentage: number | null }[]
}) {
  const measured =
    grapes.length > 1 && grapes.every((grape) => grape.percentage)

  return (
    <div>
      {measured && (
        <div
          aria-hidden="true"
          className="flex h-2.5 w-full gap-[3px] overflow-hidden"
        >
          {grapes.map((grape, index) => (
            <span
              key={grape.variety}
              className="h-full bg-encre"
              style={{
                width: `${grape.percentage}%`,
                opacity: SEGMENT_OPACITY[index] ?? 0.1,
              }}
            />
          ))}
        </div>
      )}
      <ul
        className={
          measured
            ? "mt-5 flex flex-wrap gap-x-8 gap-y-3"
            : "flex flex-wrap gap-x-8 gap-y-3"
        }
      >
        {grapes.map((grape, index) => (
          <li key={grape.variety} className="flex items-baseline gap-x-2.5">
            {measured && (
              <span
                aria-hidden="true"
                className="size-2 shrink-0 bg-encre"
                style={{ opacity: SEGMENT_OPACITY[index] ?? 0.1 }}
              />
            )}
            <span className="font-display text-[17px] text-encre">
              {grape.variety}
            </span>
            {grape.percentage != null && (
              <span className="text-[13px] tabular-nums text-encre-2">
                {grape.percentage} %
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
