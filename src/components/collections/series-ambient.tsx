"use client"

import { useId, useRef, type CSSProperties, type ComponentType } from "react"
import { motion } from "framer-motion"
import { ParticleField, Smoke, useOffscreenPause } from "@/components/motion/particles"
import { cn } from "@/lib/utils"

export type SeriesTheme = "golden" | "diamond" | "luxury" | "flacons"

/** Colour used by each series' vial, glows and tints. */
export const THEME_COLOR: Record<SeriesTheme, string> = {
  golden: "#d4af37",
  diamond: "#38bdf8",
  luxury: "#d97706",
  flacons: "#C9A23F",
}

/** Spray cycle shared by the Perfume Flacons mist and the icon "press". */
const MIST_CYCLE = 2.2

// Six four-point glints for the Diamond card (fixed positions, no hydration drift).
const GLINTS = [
  { left: "12%", top: "22%", size: 14, delay: 0 },
  { left: "34%", top: "70%", size: 10, delay: 0.6 },
  { left: "52%", top: "18%", size: 12, delay: 1.2 },
  { left: "68%", top: "62%", size: 16, delay: 1.8 },
  { left: "84%", top: "28%", size: 11, delay: 2.4 },
  { left: "92%", top: "78%", size: 9, delay: 3.0 },
]

/**
 * Decorative motion layer for a series header card. Render it as the first
 * child of a `relative overflow-hidden` card. It fades in shortly after the
 * card lands and pauses itself while off-screen.
 */
export function SeriesAmbient({ theme }: { theme: SeriesTheme }) {
  const ref = useRef<HTMLDivElement>(null)
  useOffscreenPause(ref)

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1, delay: 0.6 }}
      className="series-ambient pointer-events-none absolute inset-0 overflow-hidden"
    >
      {theme === "golden" && (
        <>
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.22),transparent_65%)]" />
          <ParticleField variant="flakes" count={16} seed={11} />
          <span className="amb-band amb-honey" />
        </>
      )}

      {theme === "diamond" && (
        <>
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.14),transparent_65%)]" />
          {GLINTS.map((g, i) => (
            <span
              key={i}
              className={cn("amb-glint absolute", i % 2 === 1 && "pf-half")}
              style={{ left: g.left, top: g.top, width: g.size, height: g.size, animationDelay: `${g.delay}s` } as CSSProperties}
            />
          ))}
          <span className="amb-band amb-prism" />
        </>
      )}

      {theme === "luxury" && (
        <>
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(ellipse_at_70%_100%,rgba(120,53,15,0.18),transparent_70%)]" />
          <Smoke className="bottom-0 right-[6%] h-full w-[32%]" tint="rgba(180,140,100,0.35)" height={150} />
          <ParticleField variant="embers" count={18} seed={23} />
        </>
      )}
      {/* Perfume Flacons mist is anchored to the icon: see SeriesIcon. */}
    </motion.div>
  )
}

/** The series icon in its round tile, with the per-series motion from the spec. */
export function SeriesIcon({ theme, icon: Icon }: { theme: SeriesTheme; icon: ComponentType<{ className?: string }> }) {
  const color = THEME_COLOR[theme]
  return (
    <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center" style={{ perspective: 400 }}>
      {theme === "flacons" && (
        // Puffs sprayed leftwards from the nozzle, in time with the press.
        <span className="pointer-events-none absolute right-1/2 top-1/2 h-[180px] w-[320px] -translate-y-1/2">
          <ParticleField variant="mist" count={12} seed={5} origin={{ x: 100, y: 50 }} cycle={MIST_CYCLE} color="rgba(255,250,240,0.95)" />
        </span>
      )}
      <span
        className={cn("series-icon-glow absolute inset-0 rounded-full", theme === "golden" && "is-pulsing")}
        style={{ background: `radial-gradient(circle, ${color}55, transparent 70%)` }}
      />
      <span
        className={cn(
          "relative flex h-12 w-12 items-center justify-center rounded-full border",
          theme === "golden" && "series-icon-bob",
          theme === "diamond" && "series-icon-spin",
          theme === "luxury" && "series-icon-bob",
          theme === "flacons" && "series-icon-press"
        )}
        style={{ color, borderColor: `${color}55`, backgroundColor: `${color}1f` }}
      >
        <Icon className="h-5 w-5" />
      </span>
    </span>
  )
}

/** Empty-state vial: a drop falls in and the liquid fills to 78%, in the series colour. */
export function VialEmptyState({ theme, message }: { theme: SeriesTheme; message: string }) {
  const color = THEME_COLOR[theme]
  const clipId = `vial-clip-${useId().replace(/:/g, "")}`
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center justify-center gap-5 rounded-sm border border-border/60 bg-secondary/10 py-14 text-center"
    >
      <svg width="64" height="104" viewBox="0 0 64 104" aria-hidden="true" className="vial overflow-visible">
        <defs>
          <clipPath id={clipId}>
            <path d="M22 30 h20 v10 c8 4 12 10 12 18 v30 a10 10 0 0 1 -10 10 h-24 a10 10 0 0 1 -10 -10 v-30 c0 -8 4 -14 12 -18 z" />
          </clipPath>
        </defs>
        {/* falling drop */}
        <path className="vial-drop" d="M32 0 c3 5 5 8 5 11 a5 5 0 0 1 -10 0 c0 -3 2 -6 5 -11 z" fill={color} />
        {/* liquid */}
        <g clipPath={`url(#${clipId})`}>
          <rect className="vial-liquid" x="0" y="30" width="64" height="68" fill={color} opacity="0.85" />
        </g>
        {/* glass */}
        <path
          d="M22 30 h20 v10 c8 4 12 10 12 18 v30 a10 10 0 0 1 -10 10 h-24 a10 10 0 0 1 -10 -10 v-30 c0 -8 4 -14 12 -18 z"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          className="text-foreground"
        />
        <rect x="20" y="22" width="24" height="9" rx="2" fill={color} opacity="0.55" />
        <path d="M18 54 v26" stroke="white" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <p className="max-w-xs text-sm text-foreground/60">{message}</p>
    </motion.div>
  )
}
