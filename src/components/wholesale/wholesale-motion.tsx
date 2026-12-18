"use client"

import { motion } from "framer-motion"
import { LUXE_EASE } from "@/components/motion/reveal"
import type { ReactNode } from "react"

/**
 * Volume tiers drawn as gold bars that grow from the baseline.
 * Labels are the real "Estimated Order Volume" options from the inquiry form;
 * bar heights only show the order of the tiers.
 */
export function VolumeTiers({ tiers }: { tiers: string[] }) {
  // "Starter Wholesale (50 - 100 units)" -> name "Starter Wholesale", range "50 - 100 units"
  const parsed = tiers.map((t) => {
    const m = t.match(/^(.*?)\s*\((.*)\)\s*$/)
    return m ? { name: m[1], range: m[2] } : { name: t, range: "" }
  })
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
      className="flex h-56 items-end gap-3 border-b border-border/70 sm:gap-5"
    >
      {parsed.map((tier, i) => (
        <div key={tier.name} className="flex h-full flex-1 flex-col justify-end">
          <motion.span
            variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.5 } } }}
            className="mb-2 block text-center text-[10px] font-semibold uppercase leading-tight tracking-wider text-foreground/60 sm:text-[11px]"
          >
            {tier.range || tier.name}
          </motion.span>
          <motion.div
            variants={{
              hidden: { scaleY: 0 },
              visible: { scaleY: 1, transition: { duration: 1, ease: LUXE_EASE } },
            }}
            style={{ height: `${30 + (i / Math.max(1, parsed.length - 1)) * 70}%` }}
            className="origin-bottom rounded-t-sm bg-gradient-to-t from-[#b8892b] via-accent to-[#E8C872] shadow-[0_-6px_20px_-6px_rgba(201,162,63,0.5)]"
          />
          <span className="mt-2 block text-center text-[10px] text-foreground/50 sm:text-xs">{tier.name}</span>
        </div>
      ))}
    </motion.div>
  )
}

export interface Step {
  /** A rendered icon element, e.g. <Send className="h-5 w-5" /> */
  icon: ReactNode
  title: string
  text: string
}

/** Steps pop in one by one while a gold line draws between them. */
export function HowItWorks({ steps }: { steps: Step[] }) {
  return (
    <motion.ol
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.25 } } }}
      className="relative grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-6"
    >
      {/* Connecting line (horizontal on desktop, vertical on phones) */}
      <motion.span
        aria-hidden="true"
        variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1, transition: { duration: 1.4, ease: LUXE_EASE } } }}
        className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px origin-left bg-gradient-to-r from-accent/30 via-accent to-accent/30 md:block"
      />
      <motion.span
        aria-hidden="true"
        variants={{ hidden: { scaleY: 0 }, visible: { scaleY: 1, transition: { duration: 1.4, ease: LUXE_EASE } } }}
        className="absolute bottom-6 left-6 top-6 w-px origin-top bg-gradient-to-b from-accent/30 via-accent to-accent/30 md:hidden"
      />
      {steps.map((step, i) => (
        <motion.li
          key={step.title}
          variants={{
            hidden: { opacity: 0, scale: 0.6 },
            visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 320, damping: 20 } },
          }}
          className="relative flex gap-4 md:flex-col md:items-center md:text-center"
        >
          <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-accent/50 bg-background text-accent shadow-[0_0_0_6px_var(--background)]">
            {step.icon}
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-black">
              {i + 1}
            </span>
          </span>
          <div>
            <h3 className="font-heading text-base font-bold text-foreground">{step.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-foreground/65 sm:text-sm">{step.text}</p>
          </div>
        </motion.li>
      ))}
    </motion.ol>
  )
}
