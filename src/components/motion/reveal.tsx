"use client"

import { Children, type ReactNode } from "react"
import { motion, type Variants } from "framer-motion"
import { cn } from "@/lib/utils"

/** Shared easing curve: a soft, cinematic ease-out used across the storefront. */
export const LUXE_EASE = [0.22, 1, 0.36, 1] as const

/** Spring used by sliding tab / filter pills (layoutId indicators). */
export const SPRING_TAB = { type: "spring", stiffness: 420, damping: 34 } as const

// Triggers a little before an element is fully on screen and only once,
// so content never "re-hides" while the shopper scrolls back up.
const VIEWPORT = { once: true, margin: "0px 0px -8% 0px" } as const

type Direction = "up" | "down" | "left" | "right" | "none"

function offset(direction: Direction, distance: number) {
  switch (direction) {
    case "up":
      return { y: distance }
    case "down":
      return { y: -distance }
    case "left":
      return { x: distance }
    case "right":
      return { x: -distance }
    default:
      return {}
  }
}

interface RevealProps {
  children: ReactNode
  className?: string
  id?: string
  delay?: number
  duration?: number
  direction?: Direction
  distance?: number
  /** Adds a soft focus-pull (blur → sharp) to the entrance. */
  blur?: boolean
  as?: "div" | "section" | "span" | "li" | "article"
}

/** Fades and rises its content into view the first time it is scrolled to. */
export function Reveal({
  children,
  className,
  id,
  delay = 0,
  duration = 0.9,
  direction = "up",
  distance = 28,
  blur = false,
  as = "div",
}: RevealProps) {
  const Component = motion[as]
  return (
    <Component
      id={id}
      className={className}
      initial={{ opacity: 0, ...offset(direction, distance), ...(blur ? { filter: "blur(8px)" } : {}) }}
      whileInView={{ opacity: 1, x: 0, y: 0, ...(blur ? { filter: "blur(0px)" } : {}) }}
      viewport={VIEWPORT}
      transition={{ duration, delay, ease: LUXE_EASE }}
    >
      {children}
    </Component>
  )
}

const containerVariants: Variants = {
  hidden: {},
  visible: (stagger: number) => ({ transition: { staggerChildren: stagger } }),
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease: LUXE_EASE } },
}

// Curtain-rise: each card rises while its clip lifts from the bottom 70%.
// The clip is removed afterwards so hover lifts and shadows are never cut off.
const curtainVariants: Variants = {
  hidden: { opacity: 0, y: 40, clipPath: "inset(30% 0% 0% 0%)" },
  visible: {
    opacity: 1,
    y: 0,
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 0.9, ease: LUXE_EASE },
    transitionEnd: { clipPath: "none" },
  },
}

// Flip-up: cards tip forward from rotateX(-25deg) as they rise.
const flipVariants: Variants = {
  hidden: { opacity: 0, rotateX: -25, y: 30, transformPerspective: 900 },
  visible: { opacity: 1, rotateX: 0, y: 0, transformPerspective: 900, transition: { duration: 0.8, ease: LUXE_EASE } },
}

/**
 * Grid / list whose direct children cascade into view one after another.
 * Each child is wrapped so cards keep stretching to the full row height.
 */
export function StaggerGroup({
  children,
  className,
  itemClassName,
  stagger = 0.09,
  variant = "rise",
}: {
  children: ReactNode
  className?: string
  itemClassName?: string
  stagger?: number
  /** "rise" (default) fades cards up; "curtain" adds a clip-path reveal; "flip" tips cards up in 3D. */
  variant?: "rise" | "curtain" | "flip"
}) {
  const childVariants = variant === "curtain" ? curtainVariants : variant === "flip" ? flipVariants : itemVariants
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      custom={stagger}
      variants={containerVariants}
    >
      {Children.map(children, (child) =>
        child == null || child === false ? null : (
          <motion.div variants={childVariants} className={cn("flex [&>*]:w-full", itemClassName)}>
            {child}
          </motion.div>
        )
      )}
    </motion.div>
  )
}

/**
 * Uncovers its content with a clip-path wipe (bottom → top by default) while
 * the content settles from a slight zoom. Fires once, when scrolled to.
 */
export function Unmask({
  children,
  className,
  from = "bottom",
  duration = 1.3,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  from?: "bottom" | "top" | "center"
  duration?: number
  delay?: number
}) {
  const start =
    from === "bottom" ? "inset(100% 0% 0% 0%)" : from === "top" ? "inset(0% 0% 100% 0%)" : "inset(20% 20% 20% 20%)"
  return (
    <motion.div
      className={cn("overflow-hidden", className)}
      initial={{ clipPath: start }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration, delay, ease: [0.7, 0, 0.2, 1] }}
    >
      <motion.div
        className="h-full w-full"
        initial={{ scale: 1.15 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: duration + 0.5, delay, ease: LUXE_EASE }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

/**
 * Section heading whose words rise out of a mask one by one,
 * followed by the brand's gold rule drawing itself in.
 */
export function SectionHeading({
  title,
  eyebrow,
  align = "center",
  className,
  titleClassName,
  as: Tag = "h2",
  rule = true,
}: {
  title: string
  eyebrow?: string
  align?: "center" | "left"
  className?: string
  titleClassName?: string
  as?: "h1" | "h2"
  rule?: boolean
}) {
  const words = title.split(" ")
  return (
    <motion.div
      className={cn(align === "center" ? "text-center" : "text-left", className)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
    >
      {eyebrow && (
        <motion.span
          variants={{
            hidden: { opacity: 0, letterSpacing: "0.5em" },
            visible: { opacity: 1, letterSpacing: "0.25em", transition: { duration: 1, ease: LUXE_EASE } },
          }}
          className="mb-3 block text-xs font-semibold uppercase text-accent"
        >
          {eyebrow}
        </motion.span>
      )}
      <Tag
        className={cn("text-3xl md:text-4xl font-heading font-bold mb-4 tracking-tight", titleClassName)}
        aria-label={title}
      >
        {words.map((word, i) => (
          <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "105%", opacity: 0 },
                visible: { y: "0%", opacity: 1, transition: { duration: 0.85, ease: LUXE_EASE } },
              }}
            >
              {word}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </Tag>
      {rule && (
        <motion.div
          variants={{
            hidden: { scaleX: 0 },
            visible: { scaleX: 1, transition: { duration: 1.1, ease: LUXE_EASE, delay: 0.15 } },
          }}
          className={cn("h-px w-16 bg-accent", align === "center" ? "mx-auto origin-center" : "origin-left")}
        />
      )}
    </motion.div>
  )
}
