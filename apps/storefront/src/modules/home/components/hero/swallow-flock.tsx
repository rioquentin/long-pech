"use client"

import { motion, useTransform, type MotionValue } from "motion/react"
import ResponsiveImage from "./responsive-image"

/**
 * The swallow in flight cut out of Nicolas Robert's plate (see
 * public/images/hero/CREDITS.md), turned into a plain black silhouette.
 */
const SWALLOW_SRC = "/images/hero/hirondelle-en-vol.webp"
const SWALLOW_ASPECT = 1001 / 900

type Bird = {
  /** Centre of the bird, as fractions of the flock's box. */
  x: number
  y: number
  /** Width in px: small and far at the bottom, larger and closer at the top. */
  size: number
  /** Heading, in degrees; `mirror` flips it to fly the other way. */
  rotate: number
  mirror?: boolean
  /** How far it climbs (px) while the hero text fades, for a bit of parallax. */
  climb: number
}

// A loose, rising trail: uneven gaps, a few far-off birds, each heading its
// own way, the whole flock drifting up like a thermal.
const FLOCK: Bird[] = [
  { x: 0.56, y: 0.99, size: 13, rotate: -24, climb: 30 },
  { x: 0.36, y: 0.93, size: 15, rotate: -4, mirror: true, climb: 38 },
  { x: 0.64, y: 0.83, size: 20, rotate: -46, climb: 52 },
  { x: 0.28, y: 0.71, size: 25, rotate: -14, mirror: true, climb: 66 },
  { x: 0.5, y: 0.64, size: 29, rotate: -58, climb: 80 },
  { x: 0.74, y: 0.5, size: 37, rotate: -26, climb: 100 },
  { x: 0.34, y: 0.37, size: 45, rotate: -6, mirror: true, climb: 125 },
  { x: 0.64, y: 0.21, size: 56, rotate: -40, climb: 150 },
  { x: 0.38, y: 0.03, size: 70, rotate: -18, climb: 180 },
]

/** A few small birds for phones, beside the hero's main button. */
export const MOBILE_FLOCK: Bird[] = [
  { x: 0.2, y: 0.85, size: 10, rotate: -20, climb: 14 },
  { x: 0.5, y: 0.6, size: 13, rotate: -40, mirror: true, climb: 22 },
  { x: 0.74, y: 0.36, size: 17, rotate: -12, climb: 30 },
  { x: 0.92, y: 0.1, size: 22, rotate: -34, climb: 40 },
]

function FlockBird({
  bird,
  progress,
  animate,
}: {
  bird: Bird
  progress: MotionValue<number>
  animate: boolean
}) {
  const y = useTransform(progress, [0, 0.3], [0, -bird.climb])

  return (
    <motion.div
      className="absolute"
      style={{
        left: `${bird.x * 100}%`,
        top: `${bird.y * 100}%`,
        width: bird.size,
        height: bird.size * SWALLOW_ASPECT,
        // Centre the bird on its point (margins, so transforms stay free).
        marginLeft: -bird.size / 2,
        marginTop: (-bird.size * SWALLOW_ASPECT) / 2,
        rotate: bird.rotate,
        scaleX: bird.mirror ? -1 : 1,
        ...(animate ? { y } : {}),
      }}
    >
      <ResponsiveImage
        src={SWALLOW_SRC}
        alt=""
        sizes={`${bird.size}px`}
        className="absolute inset-0 h-full w-full [filter:brightness(0)]"
      />
    </motion.div>
  )
}

/**
 * A small flock of black swallow silhouettes rising in the page margin, small
 * at the bottom and larger towards the top. Decorative.
 */
export default function SwallowFlock({
  progress,
  animate,
  birds = FLOCK,
  className,
  style,
}: {
  progress: MotionValue<number>
  animate: boolean
  /** The birds to draw; the tall margin flock by default. */
  birds?: Bird[]
  className?: string
  style?: React.ComponentProps<typeof motion.div>["style"]
}) {
  return (
    <motion.div aria-hidden="true" className={className} style={style}>
      {birds.map((bird) => (
        <FlockBird
          key={`${bird.x}-${bird.y}`}
          bird={bird}
          progress={progress}
          animate={animate}
        />
      ))}
    </motion.div>
  )
}
