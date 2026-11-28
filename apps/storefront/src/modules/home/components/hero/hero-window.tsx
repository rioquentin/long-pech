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

import { tornSheetPaths } from "./torn-edge"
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
const WINDOW_INSET_TOP = DESKTOP_NAV_HEIGHT + 36
const WINDOW_INSET_BOTTOM = 48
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

/** Where the window's sides end up once fully open: just past the viewport. */
const OPEN_INSET = -32

/**
 * Draws the page as a sheet of paper torn open around the photo, and keeps the
 * tear in sync with the scroll: the hole grows from the window to past the
 * viewport. The photo's own server-rendered clip is dropped once the sheet is
 * drawn, since the sheet now does the framing.
 */
function useTornWindow(
  refs: {
    photoLayer: React.RefObject<HTMLDivElement | null>
    sheet: React.RefObject<SVGPathElement | null>
    core: React.RefObject<SVGPathElement | null>
  },
  progress: MotionValue<number>,
  enabled: boolean,
  animate: boolean
) {
  const { photoLayer, sheet, core } = refs

  useEffect(() => {
    const layer = photoLayer.current
    const sheetPath = sheet.current
    const corePath = core.current
    if (!layer || !sheetPath || !corePath || !enabled) {
      return
    }
    layer.style.clipPath = "none"

    let size = { width: layer.clientWidth, height: layer.clientHeight }
    const apply = (p: number) => {
      const open = animate
        ? easeInOutCubic(Math.min(1, Math.max(0, p / OPEN_UNTIL)))
        : 0
      const start = windowInsets(size.width)
      const inset = (from: number) => from + (OPEN_INSET - from) * open
      const paths = tornSheetPaths(size.width, size.height, {
        left: inset(start.left),
        top: inset(start.top),
        right: size.width - inset(start.right),
        bottom: size.height - inset(start.bottom),
      })
      sheetPath.setAttribute("d", paths.sheet)
      corePath.setAttribute("d", paths.core)
    }

    const observer = new ResizeObserver(([entry]) => {
      size = {
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }
      apply(progress.get())
    })
    observer.observe(layer)
    const unsubscribe = progress.on("change", apply)
    apply(progress.get())

    return () => {
      observer.disconnect()
      unsubscribe()
      layer.style.clipPath = ""
    }
  }, [photoLayer, sheet, core, progress, enabled, animate])
}

/**
 * Home hero, "la fenêtre sur le coteau": an editorial title next to a window
 * torn into the page, the vineyard showing through. On desktop, scrolling opens the window until the landscape
 * fills the screen, then the next section rises over the photo like a horizon,
 * its edge following the Long Pech ridge. On mobile, or with reduced motion,
 * the layout stays static.
 */
export default function HeroWindow({ content }: { content: HeroContent }) {
  const sectionRef = useRef<HTMLElement>(null)
  const photoLayerRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<SVGPathElement>(null)
  const coreRef = useRef<SVGPathElement>(null)
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const reduceMotion = useReducedMotion()
  const animate = isDesktop && !reduceMotion

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  useTornWindow(
    { photoLayer: photoLayerRef, sheet: sheetRef, core: coreRef },
    scrollYProgress,
    isDesktop,
    animate
  )

  const textOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])
  const textY = useTransform(scrollYProgress, [0, 0.3], [0, -32])
  const photoScale = useTransform(scrollYProgress, [0, OPEN_UNTIL], [1.12, 1])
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
      <div className="lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
        {/* Photo: a ridge-topped frame on mobile, the opening window on desktop. */}
        <div
          ref={photoLayerRef}
          className={cn(
            "relative mx-6 mt-4 aspect-[4/5] overflow-hidden",
            "lg:absolute lg:inset-0 lg:m-0 lg:aspect-auto",
            // Server-rendered closed window, kept in sync with the scroll by the script.
            "lg:[clip-path:inset(112px_max(24px,calc((100%-1440px)/2+24px))_48px_calc(max(24px,calc((100%-1440px)/2+24px))+(min(100%,1440px)-48px)*0.46))]"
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

        {/*
          The page as a torn sheet of paper over the photo (desktop): white
          fibrous core under the cream surface, with a shadow cast on the photo.
        */}
        {isDesktop && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible [filter:drop-shadow(0_1px_1px_rgb(29_42_58/0.35))_drop-shadow(0_8px_18px_rgb(29_42_58/0.22))]"
          >
            <path ref={coreRef} fillRule="evenodd" className="fill-[#fffdf7]" />
            <path ref={sheetRef} fillRule="evenodd" className="fill-craie" />
          </svg>
        )}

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
