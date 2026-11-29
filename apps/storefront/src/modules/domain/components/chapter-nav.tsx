"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

type Chapter = { id: string; number: string; title: string }

/**
 * The page's chapters, kept in view on desktop; the chapter being read is
 * marked as it scrolls past the middle of the screen.
 */
export default function ChapterNav({
  chapters,
}: {
  chapters: readonly Chapter[]
}) {
  const [active, setActive] = useState<string>(chapters[0]?.id ?? "")

  useEffect(() => {
    const sections = chapters
      .map((chapter) => document.getElementById(chapter.id))
      .filter((section): section is HTMLElement => section !== null)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) {
          setActive(visible.target.id)
        }
      },
      // A thin band across the middle of the screen.
      { rootMargin: "-45% 0px -50% 0px" }
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [chapters])

  return (
    <nav aria-label="Chapitres">
      <ol className="space-y-3">
        {chapters.map((chapter) => {
          const current = chapter.id === active
          return (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                aria-current={current ? "location" : undefined}
                className={cn(
                  "group flex items-baseline gap-x-3 text-[14px] transition-colors",
                  current ? "text-encre" : "text-encre-2 hover:text-brique"
                )}
              >
                <span
                  className={cn(
                    "w-6 font-display text-[13px] italic transition-colors",
                    current ? "text-brique" : "text-encre-2/70"
                  )}
                >
                  {chapter.number}
                </span>
                <span
                  className={cn(
                    "border-b transition-colors",
                    current ? "border-brique" : "border-transparent"
                  )}
                >
                  {chapter.title}
                </span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
