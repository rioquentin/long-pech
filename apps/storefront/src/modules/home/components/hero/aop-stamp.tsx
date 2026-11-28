"use client"

import { useId } from "react"

const SIZE = 132
const CENTER = SIZE / 2

/**
 * Round rubber stamp "AOP Gaillac", inked in brick red: a double ring, the
 * full name of the label around it and the abbreviation in the middle. The ink
 * is slightly patchy, as a real stamp never prints evenly.
 */
export default function AopStamp({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "")
  const arcId = `${id}-arc`
  const inkId = `${id}-ink`
  const textRadius = 45

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      width={SIZE}
      height={SIZE}
      role="img"
      aria-label="Appellation d'origine protégée Gaillac"
      className={className}
    >
      <defs>
        <path
          id={arcId}
          d={`M ${
            CENTER - textRadius
          },${CENTER} a ${textRadius},${textRadius} 0 1,1 ${
            textRadius * 2
          },0 a ${textRadius},${textRadius} 0 1,1 ${-textRadius * 2},0`}
        />
        {/* Uneven ink: sparse gaps where the stamp did not touch the paper. */}
        <filter id={inkId} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="1.1"
            numOctaves="2"
            seed="4"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 -0.95"
            result="coverage"
          />
          <feComposite in="SourceGraphic" in2="coverage" operator="in" />
        </filter>
      </defs>

      <g filter={`url(#${inkId})`} className="fill-brique stroke-brique">
        <circle cx={CENTER} cy={CENTER} r={62} fill="none" strokeWidth={2.4} />
        <circle cx={CENTER} cy={CENTER} r={56} fill="none" strokeWidth={0.9} />
        <circle cx={CENTER} cy={CENTER} r={33} fill="none" strokeWidth={0.9} />
        <text
          className="font-text"
          fontSize={8.4}
          fontWeight={700}
          stroke="none"
        >
          {/* Spread evenly around the whole circle. */}
          <textPath
            href={`#${arcId}`}
            startOffset="0"
            textLength={Math.round(2 * Math.PI * textRadius) - 4}
            lengthAdjust="spacing"
          >
            APPELLATION D&apos;ORIGINE PROTÉGÉE · GAILLAC ·
          </textPath>
        </text>
        <text
          x={CENTER}
          y={CENTER + 2}
          textAnchor="middle"
          className="font-display"
          fontSize={25}
          stroke="none"
        >
          AOP
        </text>
        <text
          x={CENTER}
          y={CENTER + 17}
          textAnchor="middle"
          className="font-text"
          fontSize={7}
          fontWeight={700}
          letterSpacing={1.6}
          stroke="none"
        >
          GAILLAC
        </text>
      </g>
    </svg>
  )
}
