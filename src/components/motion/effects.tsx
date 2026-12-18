"use client"

import { useRef, type ReactNode } from "react"
import { motion, MotionConfig, useMotionValue, useScroll, useSpring } from "framer-motion"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

/** Honours the visitor's "reduce motion" OS setting for every Framer Motion animation. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

/** Thin gold reading-progress line pinned to the very top of the viewport. */
export function ScrollProgress() {
  const pathname = usePathname()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 })

  if (pathname?.startsWith("/admin")) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-[2px] origin-left bg-gradient-to-r from-accent/40 via-accent to-[#f3d267]"
    />
  )
}

/**
 * Gently pulls its child towards the cursor (desktop only).
 * Uses springs on transform only, so it never triggers layout.
 */
export function Magnetic({
  children,
  strength = 0.25,
  className,
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 })
  const springY = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 })

  const handleMove = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse" || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength)
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength)
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{ x: springX, y: springY }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  )
}

/** Infinite, GPU-only marquee ribbon (pure CSS animation, pauses on hover). */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <div className="marquee-track flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-10 whitespace-nowrap">
          <span>{item}</span>
          <span className="text-accent">✦</span>
        </span>
      ))}
    </div>
  )

  return (
    <div className={cn("marquee group flex overflow-hidden select-none", className)}>
      {row(false)}
      {row(true)}
    </div>
  )
}
