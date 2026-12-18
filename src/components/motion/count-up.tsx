"use client"

import { useEffect, useRef } from "react"
import { animate, useInView, useReducedMotion } from "framer-motion"
import { LUXE_EASE } from "./reveal"

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})
const numberFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 })

interface CountUpProps {
  /** The real value to land on. */
  value: number
  /** Format as Indian rupees (₹1,299). Otherwise en-IN grouping (1,299). */
  currency?: boolean
  prefix?: string
  suffix?: string
  /** Seconds. */
  duration?: number
  delay?: number
  className?: string
}

/**
 * Tweens a number from 0 to `value` the first time it scrolls into view.
 * The final value is server-rendered, so it reads correctly without JS and
 * for screen readers; only the visible digits animate.
 */
export function CountUp({
  value,
  currency = false,
  prefix = "",
  suffix = "",
  duration = 1.4,
  delay = 0,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })
  const reduce = useReducedMotion()

  const format = (n: number) =>
    `${prefix}${currency ? inrFormatter.format(Math.round(n)) : numberFormatter.format(Math.round(n))}${suffix}`

  useEffect(() => {
    const el = ref.current
    if (!el || !inView || reduce || !Number.isFinite(value)) return
    const controls = animate(0, value, {
      duration,
      delay,
      ease: LUXE_EASE,
      onUpdate: (latest) => {
        el.textContent = format(latest)
      },
    })
    return () => controls.stop()
    // format only depends on the props listed here
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value, duration, delay, currency, prefix, suffix])

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {format(value)}
    </span>
  )
}
