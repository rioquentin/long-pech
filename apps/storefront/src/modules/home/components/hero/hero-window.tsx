"use client"

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"
import { useReducedMotion } from "@lib/hooks/use-reduced-motion"
import { useEffect, useRef, useState } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { DESKTOP_NAV_HEIGHT } from "@modules/layout/components/desktop-nav"
import { MOBILE_NAV_HEIGHT } from "@modules/layout/components/mobile-nav"
import { cn } from "@/lib/utils"

import AopStamp from "./aop-stamp"
import ResponsiveImage from "./responsive-image"
import SwallowFlock, { MOBILE_FLOCK } from "./swallow-flock"
import { tornPrintClips } from "./torn-edge"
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

/**
 * Phones: the print fills the top of the screen, one gutter from the sides,
 * and stops above the text block (its height is measured, so the title,
 * lede and buttons always fit below it).
 */
const MOBILE_GUTTER = 20
const MOBILE_INSET_TOP = MOBILE_NAV_HEIGHT + 22
/** Gap between the print and the text block, room for the paper and shadow. */
const MOBILE_TEXT_GAP = 30

function windowInsets(
  width: number,
  isDesktop: boolean,
  mobileTextHeight: number
): Insets {
  if (!isDesktop) {
    return {
      top: MOBILE_INSET_TOP,
      right: MOBILE_GUTTER,
      bottom: mobileTextHeight + MOBILE_TEXT_GAP,
      left: MOBILE_GUTTER,
    }
  }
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

/** Whether the query matches; null until known (server, first render). */
function useMediaQuery(query: string): boolean | null {
  const [matches, setMatches] = useState<boolean | null>(null)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [query])
  return matches
}

/**
 * Server-rendered window, until the torn print takes over the framing on the
 * client: the top of the screen on phones, the right column on desktop.
 */
const SERVER_WINDOW =
  "[clip-path:inset(78px_20px_54%_20px)] lg:[clip-path:inset(160px_max(24px,calc((100%-1440px)/2+24px))_72px_calc(max(24px,calc((100%-1440px)/2+24px))+(min(100%,1440px)-48px)*0.46))]"

/** Height of an element, kept up to date (0 while `enabled` is false). */
function useElementHeight(
  ref: React.RefObject<HTMLElement | null>,
  enabled: boolean
): number {
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) {
      return
    }
    const observer = new ResizeObserver(([entry]) =>
      setHeight(Math.round(entry.borderBoxSize[0]?.blockSize ?? 0))
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, enabled])
  return height
}

/** Distance between torn outline points on phones (4 px on desktop). */
const MOBILE_OUTLINE_STEP = 9
/** Smallest scroll progress change worth re-cutting the print for. */
const MIN_PROGRESS_STEP = 0.002

/** The print's shadows, as stacked drop-shadow filters. */
const PRINT_SHADOW =
  "[filter:drop-shadow(0_0_0.6px_rgb(29_42_58/0.45))_drop-shadow(0_1px_1px_rgb(29_42_58/0.3))_drop-shadow(3px_10px_14px_rgb(29_42_58/0.28))_drop-shadow(8px_26px_36px_rgb(29_42_58/0.16))]"

/** Where the print's sides end up once fully open: just past the viewport. */
const OPEN_INSET = -40
/** The print is laid slightly askew, as by hand, and straightens as it opens. */
const PRINT_TILT_DEG = -1.2

/**
 * Stamp position: across the print's bottom-right corner, kept inside the
 * screen. The right edge of the print sits one page gutter from the right
 * (CSS version of `windowInsets().right`).
 */
const STAMP_RIGHT = "calc(max(24px, (100% - 1440px) / 2 + 24px) - 24px)"
const STAMP_BOTTOM = "18px"
const STAMP_TILT_DEG = 8

/** The page margin left of the content column (CSS version of the gutter). */
const FLOCK_WIDTH = "calc(max(24px, (100% - 1440px) / 2 + 24px) - 36px)"

/**
 * Clips the photo as a torn print (desktop) and keeps the tear in sync with the
 * scroll: the print grows from the window to past the viewport. Returns the
 * refs to attach to the white paper layer and to the photo layer.
 */
function useTornPrint(
  progress: MotionValue<number>,
  animate: boolean,
  isDesktop: boolean,
  mobileTextHeight: number,
  /** False until the layout is known, so the server's window stays in place. */
  ready: boolean
) {
  const paperRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const paper = paperRef.current
    const image = imageRef.current
    if (!paper || !image || !ready) {
      return
    }

    let size = { width: image.clientWidth, height: image.clientHeight }
    let lastProgress = Number.NaN
    // Re-cutting a full-screen polygon is a repaint: skip changes too small to see.
    const update = (p: number) => {
      if (Math.abs(p - lastProgress) < MIN_PROGRESS_STEP) {
        return
      }
      apply(p)
    }
    const apply = (p: number) => {
      lastProgress = p
      const open = animate
        ? easeInOutCubic(Math.min(1, Math.max(0, p / OPEN_UNTIL)))
        : 0
      const start = windowInsets(size.width, isDesktop, mobileTextHeight)
      const inset = (from: number) => from + (OPEN_INSET - from) * open
      const clips = tornPrintClips(
        {
          left: inset(start.left),
          top: inset(start.top),
          right: size.width - inset(start.right),
          bottom: size.height - inset(start.bottom),
        },
        isDesktop ? undefined : MOBILE_OUTLINE_STEP
      )
      paper.style.clipPath = clips.paper
      image.style.clipPath = clips.image
    }

    const observer = new ResizeObserver(([entry]) => {
      size = {
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }
      apply(progress.get())
    })
    observer.observe(image)
    const unsubscribe = progress.on("change", update)
    apply(progress.get())

    return () => {
      observer.disconnect()
      unsubscribe()
      image.style.clipPath = ""
      paper.style.clipPath = ""
    }
  }, [progress, animate, isDesktop, mobileTextHeight, ready])

  return { paperRef, imageRef }
}

/**
 * Home hero, "la fenêtre sur le coteau": an editorial title next to a photo
 * of the vineyard, a print torn out by hand and laid on the page. On desktop,
 * scrolling enlarges the print until the landscape fills the screen, then the
 * next section rises over the photo like a horizon, its edge following the
 * Long Pech ridge. On phones the print fills the top of the screen above the
 * text and opens the same way. With reduced motion, the print stays laid on
 * the page.
 */
export default function HeroWindow({ content }: { content: HeroContent }) {
  const sectionRef = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const desktopMatch = useMediaQuery(DESKTOP_QUERY)
  const isDesktop = desktopMatch === true
  const reduceMotion = useReducedMotion()
  const animate = !reduceMotion
  const mobileTextHeight = useElementHeight(textRef, desktopMatch === false)
  // The layout is known once the breakpoint is, and on phones the text's height.
  const layoutReady = isDesktop || mobileTextHeight > 0

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  const { paperRef, imageRef } = useTornPrint(
    scrollYProgress,
    animate,
    isDesktop,
    mobileTextHeight,
    layoutReady
  )

  const textOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])
  const textY = useTransform(scrollYProgress, [0, 0.3], [0, -32])
  const photoScale = useTransform(scrollYProgress, [0, OPEN_UNTIL], [1.12, 1])
  const printTilt = useTransform(
    scrollYProgress,
    [0, OPEN_UNTIL],
    [PRINT_TILT_DEG, 0]
  )
  const shadeOpacity = useTransform(scrollYProgress, [0.55, 0.9], [0, 1])
  const closingOpacity = useTransform(scrollYProgress, [0.72, 0.92], [0, 1])
  const closingY = useTransform(scrollYProgress, [0.72, 0.92], [24, 0])

  // Phones: the stacked shadow filters are repainted over the whole screen on
  // every frame while the print opens, which stutters. They are shown only
  // while the print rests on the page.
  const [atRest, setAtRest] = useState(true)
  useMotionValueEvent(scrollYProgress, "change", (p) => setAtRest(p < 0.01))

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className={cn(
        // Pulled up under the navbar so the hero fills the first screen.
        "relative -mt-14 bg-craie font-text text-encre lg:-mt-[76px]",
        // About half a screen of scrolling to open the print on phones, 0.7 on
        // desktop: enough for the effect, short enough to reach the wines.
        animate && "h-[155vh] lg:h-[170vh]"
      )}
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-craie bg-grain">
        {/*
          Desktop: the torn print, laid slightly askew on the page and casting a
          shadow on it. The white layer is the paper's core around the image.
        */}
        <motion.div
          className={cn(
            "absolute inset-0",
            (atRest || !animate || isDesktop) && PRINT_SHADOW
          )}
          style={{ rotate: animate ? printTilt : PRINT_TILT_DEG }}
        >
          <div
            ref={paperRef}
            aria-hidden="true"
            className={cn("absolute inset-0 bg-[#fffdf7]", SERVER_WINDOW)}
          />
          <div
            ref={imageRef}
            className={cn("absolute inset-0 overflow-hidden", SERVER_WINDOW)}
          >
            <motion.div
              className="absolute inset-0"
              style={animate ? { scale: photoScale } : undefined}
            >
              {/* On a phone the print is taller than the photo's ratio: about
                  140vw of photo width at rest (the 1600 px copy on most phones). */}
              <ResponsiveImage
                src={content.photo.src}
                alt={content.photo.alt}
                priority
                sizes="(min-width: 64rem) 100vw, 140vw"
                className="absolute inset-0 h-full w-full object-cover"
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
        </motion.div>

        {/*
          Text. On desktop it sits left of the window; on phones, below the
          print. It fades as the print opens.
        */}
        <div className="content-container absolute inset-x-0 bottom-0 pb-7 lg:inset-0 lg:flex lg:items-center lg:pt-[76px] lg:pb-0">
          <motion.div
            ref={textRef}
            className="relative lg:max-w-[40%]"
            style={{
              opacity: animate ? textOpacity : 1,
              y: animate ? textY : 0,
            }}
          >
            {/* A few swallows beside the main button, on phones (never over the photo). */}
            {desktopMatch === false && (
              <SwallowFlock
                progress={scrollYProgress}
                animate={animate}
                birds={MOBILE_FLOCK}
                className="pointer-events-none absolute bottom-[34px] right-0 h-[64px] w-[112px]"
              />
            )}
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              {content.eyebrow}
            </p>
            <h1
              id="hero-title"
              className="mt-3 font-display text-[2.05rem] leading-[1.06] tracking-[-0.01em] text-balance sm:text-[2.6rem] lg:mt-5 lg:text-[clamp(3rem,4.6vw,4.75rem)]"
            >
              {content.title}
            </h1>
            <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-encre-2 lg:mt-6 lg:text-lg">
              {content.lede}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4 lg:mt-9">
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
          A flock of black swallows rising in the left margin, beside the title.
          Only where the margin is wide enough to hold it.
        */}
        {isDesktop && (
          <SwallowFlock
            progress={scrollYProgress}
            animate={animate}
            className="pointer-events-none absolute top-[30%] hidden h-[50%] min-[1680px]:block"
            style={{
              left: 12,
              width: FLOCK_WIDTH,
              ...(animate ? { opacity: textOpacity } : {}),
            }}
          />
        )}

        {/*
          "AOP Gaillac" stamp pressed across the print's bottom-right corner, as
          on a notebook page. It is printed on load and fades with the text.
        */}
        {layoutReady && (
          <motion.div
            className="pointer-events-none absolute origin-top-right scale-[0.62] mix-blend-multiply lg:origin-bottom-right lg:scale-100"
            style={
              isDesktop
                ? {
                    right: STAMP_RIGHT,
                    bottom: STAMP_BOTTOM,
                    opacity: animate ? textOpacity : 1,
                  }
                : {
                    // Phones: across the print's top-right corner, clear of
                    // the swallows beside the text.
                    right: 6,
                    top: MOBILE_INSET_TOP - 16,
                    opacity: animate ? textOpacity : 1,
                  }
            }
          >
            <motion.div
              initial={
                reduceMotion ? false : { scale: 1.3, opacity: 0, rotate: 3 }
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

        {animate && (
          <motion.p
            aria-hidden="true"
            className="content-container absolute inset-x-0 bottom-[104px] font-display text-[1.9rem] leading-tight text-craie lg:bottom-[120px] lg:text-[clamp(2rem,3.4vw,3.5rem)]"
            style={{ opacity: closingOpacity, y: closingY }}
          >
            {content.closingLine}
          </motion.p>
        )}
      </div>

      {/*
        Horizon: the top of the next section, cut along the ridge. It sits at the
        very end of the hero, so once the scene unpins it rises over the photo.
        Its colour is the next section's (the wine list, on `calcaire`).
      */}
      {animate && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-10 bg-calcaire bg-grain"
          style={{ height: HORIZON_AMPLITUDE, clipPath: HORIZON_CLIP }}
        />
      )}
    </section>
  )
}
