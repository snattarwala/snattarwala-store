"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { LUXE_EASE, SPRING_TAB } from "@/components/motion/reveal"

export interface TocItem {
  id: string
  text: string
}

/**
 * Sticky "On this page" list (shown from 1280 px), built from the article's
 * `##` headings. The gold marker springs to the heading currently in view.
 */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null)

  useEffect(() => {
    if (items.length === 0) return
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => !!el)
    if (headings.length === 0) return

    const visible = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top)
          else visible.delete(entry.target.id)
        }
        if (visible.size > 0) {
          // The highest heading inside the reading band wins.
          const [id] = [...visible.entries()].sort((a, b) => a[1] - b[1])[0]
          setActive(id)
        }
      },
      { rootMargin: "-90px 0px -60% 0px" }
    )
    headings.forEach((h) => observer.observe(h))
    return () => observer.disconnect()
  }, [items])

  if (items.length < 2) return null

  return (
    <motion.nav
      aria-label="On this page"
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay: 0.6, ease: LUXE_EASE }}
      className="text-sm"
    >
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-foreground/50">On this page</p>
      <ul className="relative border-l border-border/70">
        {items.map((item) => {
          const isActive = active === item.id
          return (
            <li key={item.id} className="relative">
              {isActive && (
                <motion.span
                  layoutId="toc-marker"
                  transition={SPRING_TAB}
                  className="absolute -left-px top-0 h-full w-[2px] bg-accent"
                />
              )}
              <a
                href={`#${item.id}`}
                className={`block py-1.5 pl-4 leading-snug transition-colors ${
                  isActive ? "font-medium text-foreground" : "text-foreground/55 hover:text-foreground"
                }`}
              >
                {item.text}
              </a>
            </li>
          )
        })}
      </ul>
    </motion.nav>
  )
}
