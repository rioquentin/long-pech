"use client"

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { DESKTOP_NAV_HEIGHT } from "@modules/layout/components/desktop-nav"
import { cn } from "@/lib/utils"

import AopStamp from "./aop-stamp"
import { tornPaperTopAt, tornPrintClips } from "./torn-edge"
import { ridgeTopPolygon, type Insets } from "./window-clip"

export type HeroContent = {
  eyebrow: string
  title: string
  lede: string
  primaryCta: { label: string; href: string }
  secondaryCta: { label: string; href: string }
  /** Line revealed once the window has opened onto the landscape. */
  closingLine: string
  photo: { src: string; alt: string }
}

/** Matches Tailwind's `lg` breakpoint, where the scroll animation runs. */
const DESKTOP_QUERY = "(min-width: 64rem)"
const CONTAINER_MAX = 1440
const CONTAINER_PADDING = 24
/** Share of the content width taken by the text column before the window starts. */
const TEXT_SHARE = 0.46
/** The hero slides under the desktop navbar, so the window starts below it. */
// The torn paper reaches up to ~35 px outside the image (white core, tilt),
// so the image keeps clear of the navbar and its ridge band (14 px) with room
// to breathe, and of the bottom edge so the shadow is not cut.
const WINDOW_INSET_TOP = DESKTOP_NAV_HEIGHT + 84
const WINDOW_INSET_BOTTOM = 72
/**
 * Height of the ridge relief on the horizon that rises over the photo once the
 * window is open. It is the only ridge on screen at that point: the navbar is
 * hidden while scrolling down.
 */
const HORIZON_AMPLITUDE = 72
const HORIZON_CLIP = ridgeTopPolygon(HORIZON_AMPLITUDE)
/** Part of the scroll during which the window opens; the rest holds the full view. */
const OPEN_UNTIL = 0.8

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function windowInsets(width: number): Insets {
  const container = Math.min(width, CONTAINER_MAX)
  const gutter = (width - container) / 2 + CONTAINER_PADDING
  const content = container - CONTAINER_PADDING * 2
  return {
    top: WINDOW_INSET_TOP,
    right: gutter,
    bottom: WINDOW_INSET_BOTTOM,
    left: gutter + content * TEXT_SHARE,
  }
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [query])
  return matches
}

/** Where the print's sides end up once fully open: just past the viewport. */
const OPEN_INSET = -40
/** The print is laid slightly askew, as by hand, and straightens as it opens. */
const PRINT_TILT_DEG = -1.2

/**
 * Swallows (cut out of Nicolas Robert's plate, see public/images/hero/CREDITS.md).
 * Sizes are the intrinsic aspect ratios of the cut-out files.
 */
const PERCHED = {
  src: "/images/hero/hirondelle-posee.webp",
  width: 150,
  aspect: 394 / 900,
  /** Where the feet are in the image, as fractions of its size. */
  feet: { x: 0.7, y: 0.82 },
  /** Where it sits on the print's top edge, from the right, as a share of the image width. */
  fromRight: 0.24,
  /** The claws grip the torn edge slightly rather than resting on its outer fibres. */
  sink: 3,
}
/**
 * Stamp position: centred near the print's bottom-left corner. The left edge
 * of the print is the CSS version of `windowInsets().left`.
 */
const STAMP_LEFT =
  "calc(max(24px, (100% - 1440px) / 2 + 24px) + (min(100%, 1440px) - 48px) * 0.46 - 58px)"
const STAMP_BOTTOM = "18px"
const STAMP_TILT_DEG = -9

const FLYING = {
  src: "/images/hero/hirondelle-en-vol.webp",
  width: 210,
  aspect: 1001 / 900,
  /** Offset of its centre from the print's top-left corner. */
  offset: { x: -24, y: 64 },
}

/**
 * Clips the photo as a torn print (desktop) and keeps the tear in sync with the
 * scroll: the print grows from the window to past the viewport. Returns the
 * refs to attach to the white paper layer and to the photo layer.
 */
function useTornPrint(
  progress: MotionValue<number>,
  enabled: boolean,
  animate: boolean
) {
  const paperRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const perchedRef = useRef<HTMLDivElement>(null)
  const flyingRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const paper = paperRef.current
    const image = imageRef.current
    if (!paper || !image || !enabled) {
      return
    }

    let size = { width: image.clientWidth, height: image.clientHeight }
    const apply = (p: number) => {
      const open = animate
        ? easeInOutCubic(Math.min(1, Math.max(0, p / OPEN_UNTIL)))
        : 0
      const start = windowInsets(size.width)
      const inset = (from: number) => from + (OPEN_INSET - from) * open
      const clips = tornPrintClips({
        left: inset(start.left),
        top: inset(start.top),
        right: size.width - inset(start.right),
        bottom: size.height - inset(start.bottom),
      })
      paper.style.clipPath = clips.paper
      image.style.clipPath = clips.image
    }

    // The swallows are placed against the closed print; they leave as it opens.
    const placeSwallows = () => {
      const start = windowInsets(size.width)
      const left = start.left
      const right = size.width - start.right
      const perched = perchedRef.current
      if (perched) {
        const x = right - (right - left) * PERCHED.fromRight
        const edge = tornPaperTopAt(x, start.top)
        const height = PERCHED.width * PERCHED.aspect
        perched.style.left = `${x - PERCHED.width * PERCHED.feet.x}px`
        perched.style.top = `${edge - height * PERCHED.feet.y + PERCHED.sink}px`
      }
      const flying = flyingRef.current
      if (flying) {
        const height = FLYING.width * FLYING.aspect
        flying.style.left = `${left + FLYING.offset.x - FLYING.width / 2}px`
        flying.style.top = `${start.top + FLYING.offset.y - height / 2}px`
      }
    }

    const observer = new ResizeObserver(([entry]) => {
      size = {
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }
      apply(progress.get())
      placeSwallows()
    })
    observer.observe(image)
    const unsubscribe = progress.on("change", apply)
    apply(progress.get())
    placeSwallows()

    return () => {
      observer.disconnect()
      unsubscribe()
      image.style.clipPath = ""
    }
  }, [progress, enabled, animate])

  return { paperRef, imageRef, perchedRef, flyingRef }
}

/**
 * Home hero, "la fenêtre sur le coteau": an editorial title next to a photo
 * of the vineyard, a print torn out by hand and laid on the page. On desktop,
 * scrolling enlarges the print until the landscape fills the screen, then the next section rises over the photo like a horizon,
 * its edge following the Long Pech ridge. On mobile, or with reduced motion,
 * the layout stays static.
 */
export default function HeroWindow({ content }: { content: HeroContent }) {
  const sectionRef = useRef<HTMLElement>(null)
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const reduceMotion = useReducedMotion()
  const animate = isDesktop && !reduceMotion

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  const { paperRef, imageRef, perchedRef, flyingRef } = useTornPrint(
    scrollYProgress,
    isDesktop,
    animate
  )

  const textOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])
  const textY = useTransform(scrollYProgress, [0, 0.3], [0, -32])
  const photoScale = useTransform(scrollYProgress, [0, OPEN_UNTIL], [1.12, 1])
  // Swallows: the perched one takes off first, the flying one drifts away
  // faster than the page (parallax).
  const perchedOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
  const perchedY = useTransform(scrollYProgress, [0, 0.12], [0, -18])
  const flyingOpacity = useTransform(scrollYProgress, [0.1, 0.3], [1, 0])
  const flyingX = useTransform(scrollYProgress, [0, 0.3], [0, 90])
  const flyingY = useTransform(scrollYProgress, [0, 0.3], [0, -160])
  const printTilt = useTransform(
    scrollYProgress,
    [0, OPEN_UNTIL],
    [PRINT_TILT_DEG, 0]
  )
  const shadeOpacity = useTransform(scrollYProgress, [0.55, 0.9], [0, 1])
  const closingOpacity = useTransform(scrollYProgress, [0.72, 0.92], [0, 1])
  const closingY = useTransform(scrollYProgress, [0.72, 0.92], [24, 0])

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className={cn(
        // Pulled up under the desktop navbar so the hero fills the first screen.
        "relative bg-craie font-text text-encre lg:-mt-[76px]",
        animate && "h-[240vh]"
      )}
    >
      <div className="bg-craie bg-grain lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
        {/*
          Desktop: the torn print, laid slightly askew on the page and casting a
          shadow on it. The white layer is the paper's core around the image.
        */}
        <motion.div
          className="relative lg:absolute lg:inset-0 lg:[filter:drop-shadow(0_0_0.6px_rgb(29_42_58/0.45))_drop-shadow(0_1px_1px_rgb(29_42_58/0.3))_drop-shadow(3px_10px_14px_rgb(29_42_58/0.28))_drop-shadow(8px_26px_36px_rgb(29_42_58/0.16))]"
          style={
            isDesktop
              ? { rotate: animate ? printTilt : PRINT_TILT_DEG }
              : undefined
          }
        >
          {isDesktop && (
            <div
              ref={paperRef}
              aria-hidden="true"
              className="absolute inset-0 bg-[#fffdf7]"
            />
          )}
          <div
            ref={imageRef}
            className={cn(
              "relative mx-6 mt-4 aspect-[4/5] overflow-hidden",
              "lg:absolute lg:inset-0 lg:m-0 lg:aspect-auto",
              // Server-rendered closed window, until the torn print takes over the framing.
              !isDesktop &&
                "lg:[clip-path:inset(160px_max(24px,calc((100%-1440px)/2+24px))_72px_calc(max(24px,calc((100%-1440px)/2+24px))+(min(100%,1440px)-48px)*0.46))]"
            )}
          >
            <motion.div
              className="absolute inset-0"
              style={animate ? { scale: photoScale } : undefined}
            >
              <Image
                src={content.photo.src}
                alt={content.photo.alt}
                fill
                priority
                sizes="(min-width: 64rem) 100vw, calc(100vw - 3rem)"
                className="object-cover"
              />
            </motion.div>
            {animate && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-encre/70 to-transparent"
                style={{ opacity: shadeOpacity }}
              />
            )}
          </div>

          {/* A swallow perched on the torn top edge; it turns with the print. */}
          {isDesktop && (
            <motion.div
              ref={perchedRef}
              aria-hidden="true"
              className="pointer-events-none absolute [filter:drop-shadow(1px_3px_2px_rgb(29_42_58/0.35))]"
              style={{
                width: PERCHED.width,
                height: PERCHED.width * PERCHED.aspect,
                ...(animate ? { opacity: perchedOpacity, y: perchedY } : {}),
              }}
            >
              <Image src={PERCHED.src} alt="" fill sizes="150px" />
            </motion.div>
          )}
        </motion.div>

        {/* Text column. On desktop it sits left of the window and fades as it opens. */}
        <div className="content-container relative py-12 lg:absolute lg:inset-0 lg:flex lg:items-center lg:pt-[76px] lg:pb-0">
          <motion.div
            className="lg:max-w-[40%]"
            style={animate ? { opacity: textOpacity, y: textY } : undefined}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              {content.eyebrow}
            </p>
            <h1
              id="hero-title"
              className="mt-5 font-display text-[2.6rem] leading-[1.04] tracking-[-0.01em] text-balance lg:text-[clamp(3rem,4.6vw,4.75rem)]"
            >
              {content.title}
            </h1>
            <p className="mt-6 max-w-[34ch] text-base leading-relaxed text-encre-2 lg:text-lg">
              {content.lede}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <LocalizedClientLink
                href={content.primaryCta.href}
                className="inline-flex h-12 items-center bg-encre px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-craie transition-colors hover:bg-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
              >
                {content.primaryCta.label}
              </LocalizedClientLink>
              <LocalizedClientLink
                href={content.secondaryCta.href}
                className="text-[12px] font-semibold uppercase tracking-[0.16em] text-encre underline decoration-pierre decoration-1 underline-offset-[6px] transition-colors hover:decoration-brique focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
              >
                {content.secondaryCta.label}
              </LocalizedClientLink>
            </div>
          </motion.div>
        </div>

        {/*
          "AOP Gaillac" stamp pressed across the print's bottom-left corner, as
          on a notebook page. It is printed on load and fades with the text.
        */}
        {isDesktop && (
          <motion.div
            className="pointer-events-none absolute mix-blend-multiply"
            style={{
              left: STAMP_LEFT,
              bottom: STAMP_BOTTOM,
              ...(animate ? { opacity: textOpacity } : {}),
            }}
          >
            <motion.div
              initial={
                reduceMotion ? false : { scale: 1.3, opacity: 0, rotate: -4 }
              }
              animate={{ scale: 1, opacity: 0.88, rotate: STAMP_TILT_DEG }}
              transition={{
                delay: 0.9,
                duration: 0.32,
                ease: [0.34, 1.56, 0.64, 1],
              }}
            >
              <AopStamp />
            </motion.div>
          </motion.div>
        )}

        {/*
          A swallow in flight over the print's corner, well above the page: its
          shadow is offset and soft. It drifts away faster than the page.
        */}
        {isDesktop && (
          <motion.div
            ref={flyingRef}
            aria-hidden="true"
            className="pointer-events-none absolute [filter:drop-shadow(16px_30px_14px_rgb(29_42_58/0.16))]"
            style={{
              width: FLYING.width,
              height: FLYING.width * FLYING.aspect,
              ...(animate
                ? { opacity: flyingOpacity, x: flyingX, y: flyingY }
                : {}),
            }}
          >
            <Image src={FLYING.src} alt="" fill sizes="210px" />
          </motion.div>
        )}

        {animate && (
          <motion.p
            aria-hidden="true"
            className="content-container absolute inset-x-0 bottom-[120px] font-display text-[clamp(2rem,3.4vw,3.5rem)] leading-tight text-craie"
            style={{ opacity: closingOpacity, y: closingY }}
          >
            {content.closingLine}
          </motion.p>
        )}
      </div>

      {/*
        Horizon: the top of the next section, cut along the ridge. It sits at the
        very end of the hero, so once the scene unpins it rises over the photo.
        Its colour matches the page background the next section sits on.
      */}
      {animate && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-10 bg-background"
          style={{ height: HORIZON_AMPLITUDE, clipPath: HORIZON_CLIP }}
        />
      )}
    </section>
  )
}
