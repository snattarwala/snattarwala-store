"use client"

import { useEffect, useMemo, useRef, type CSSProperties, type RefObject } from "react"
import { cn } from "@/lib/utils"

/**
 * Pauses every CSS animation inside `ref` while it is off-screen by toggling
 * `data-paused`, which globals.css maps to `animation-play-state: paused`.
 */
export function useOffscreenPause(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      ([entry]) => {
        el.dataset.paused = entry.isIntersecting ? "false" : "true"
      },
      { rootMargin: "80px" }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
}

/** Small deterministic PRNG so server and client render identical particles. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const r2 = (n: number) => Math.round(n * 100) / 100

export type ParticleVariant = "dust" | "flakes" | "embers" | "mist"

interface ParticleFieldProps {
  variant: ParticleVariant
  /** Particles on desktop. Phones render half (handled in CSS, so SSR stays identical). */
  count?: number
  className?: string
  /** Changes the random layout; use different seeds for fields on the same page. */
  seed?: number
  /** Overrides the variant's default colour (any CSS colour). */
  color?: string
  /** Mist only: where the puffs are sprayed from, in % of the field. */
  origin?: { x: number; y: number }
  /** Mist only: length of one spray cycle in seconds. */
  cycle?: number
}

const DEFAULT_COUNT: Record<ParticleVariant, number> = { dust: 24, flakes: 16, embers: 18, mist: 12 }

/**
 * One component behind every particle effect on the storefront (gold dust,
 * falling flakes, rising embers, sprayed mist). CSS keyframes only, capped at
 * 40 elements, paused off-screen and hidden for reduced-motion visitors.
 */
export function ParticleField({
  variant,
  count,
  className,
  seed = 7,
  color,
  origin = { x: 82, y: 50 },
  cycle = 2.2,
}: ParticleFieldProps) {
  const ref = useRef<HTMLDivElement>(null)
  useOffscreenPause(ref)

  const total = Math.min(40, Math.max(0, count ?? DEFAULT_COUNT[variant]))

  const particles = useMemo(() => {
    const rand = mulberry32(seed * 9973 + total)
    return Array.from({ length: total }, (_, i) => {
      const style: Record<string, string> = {}
      switch (variant) {
        case "dust":
          style["--pf-x"] = `${r2(rand() * 100)}%`
          style["--pf-y"] = `${r2(35 + rand() * 70)}%`
          style["--pf-size"] = `${r2(1.5 + rand() * 2.5)}px`
          style["--pf-dur"] = `${r2(9 + rand() * 9)}s`
          style["--pf-delay"] = `${r2(-rand() * 18)}s`
          style["--pf-drift"] = `${r2((rand() - 0.5) * 80)}px`
          style["--pf-travel"] = `${r2(160 + rand() * 260)}px`
          style["--pf-o"] = `${r2(0.35 + rand() * 0.5)}`
          break
        case "flakes":
          style["--pf-x"] = `${r2(rand() * 100)}%`
          style["--pf-y"] = `${r2(-15 + rand() * 50)}%`
          style["--pf-size"] = `${r2(3 + rand() * 4)}px`
          style["--pf-dur"] = `${r2(6 + rand() * 6)}s`
          style["--pf-delay"] = `${r2(-rand() * 12)}s`
          style["--pf-drift"] = `${r2((rand() - 0.5) * 60)}px`
          style["--pf-travel"] = `${r2(120 + rand() * 180)}px`
          style["--pf-rot"] = `${r2(180 + rand() * 360)}deg`
          style["--pf-o"] = `${r2(0.5 + rand() * 0.45)}`
          break
        case "embers":
          style["--pf-x"] = `${r2(40 + rand() * 60)}%`
          style["--pf-y"] = `${r2(70 + rand() * 35)}%`
          style["--pf-size"] = `${r2(2 + rand() * 2.5)}px`
          style["--pf-dur"] = `${r2(4 + rand() * 4)}s`
          style["--pf-delay"] = `${r2(-rand() * 8)}s`
          style["--pf-drift"] = `${r2((rand() - 0.5) * 50)}px`
          style["--pf-travel"] = `${r2(90 + rand() * 140)}px`
          style["--pf-o"] = `${r2(0.55 + rand() * 0.4)}`
          break
        case "mist": {
          const angle = (rand() - 0.5) * 0.9 // radians around "leftwards"
          const reach = 60 + rand() * 110
          style["--pf-x"] = `${origin.x}%`
          style["--pf-y"] = `${origin.y}%`
          style["--pf-size"] = `${r2(14 + rand() * 18)}px`
          style["--pf-dur"] = `${cycle}s`
          style["--pf-delay"] = `${r2(rand() * 0.35)}s`
          style["--pf-drift"] = `${r2(-Math.cos(angle) * reach)}px`
          style["--pf-travel"] = `${r2(Math.sin(angle) * reach)}px`
          style["--pf-scale"] = `${r2(1.6 + rand() * 1.6)}`
          style["--pf-o"] = `${r2(0.25 + rand() * 0.3)}`
          break
        }
      }
      return { key: i, style: style as CSSProperties, half: i % 2 === 1 }
    })
  }, [variant, total, seed, origin.x, origin.y, cycle])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("particle-field", className)}
      style={color ? ({ "--pf-color": color } as CSSProperties) : undefined}
    >
      {particles.map((p) => (
        <span key={p.key} className={cn("pf", `pf-${variant}`, p.half && "pf-half")} style={p.style} />
      ))}
    </div>
  )
}

/**
 * Soft incense smoke: 2-3 blurred radial plumes rising and widening on a
 * ~5.2 s loop. Position it with `className` (it fills its box, rising from the bottom centre).
 */
export function Smoke({
  className,
  plumes = 3,
  tint = "rgba(236, 228, 214, 0.55)",
  height = 180,
}: {
  className?: string
  plumes?: 2 | 3
  /** Plume colour (any CSS colour, ideally with alpha). */
  tint?: string
  /** How far the plumes rise, in px. */
  height?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  useOffscreenPause(ref)

  const plumeStyles: CSSProperties[] = [
    { "--smoke-delay": "0s", "--smoke-drift": "-14px", "--smoke-size": "62%" },
    { "--smoke-delay": "-1.8s", "--smoke-drift": "16px", "--smoke-size": "54%" },
    { "--smoke-delay": "-3.5s", "--smoke-drift": "-4px", "--smoke-size": "70%" },
  ].slice(0, plumes) as CSSProperties[]

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("smoke", className)}
      style={{ "--smoke-tint": tint, "--smoke-h": `${height}px` } as CSSProperties}
    >
      {plumeStyles.map((style, i) => (
        <span key={i} className={cn("smoke-plume", i === 2 && "pf-half")} style={style} />
      ))}
    </div>
  )
}
