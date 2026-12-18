"use client"

import { useState } from "react"
import { Check, Link2, MessageCircle } from "lucide-react"
import { motion } from "framer-motion"

const button =
  "flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground/60 transition-colors hover:border-accent hover:text-accent"

/**
 * `row` (default) sits under the article; `rail` is the vertical strip in the
 * left margin on wide screens, whose buttons pop in one by one.
 */
export function ShareButtons({ title, layout = "row" }: { title: string; layout?: "row" | "rail" }) {
  const [copied, setCopied] = useState(false)

  const copyLink = async () => {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Some browsers block automatic copying; show the link so it can be copied by hand.
      window.prompt("Copy this link:", url)
    }
  }

  const shareOnWhatsApp = () => {
    const text = encodeURIComponent(`${title} ${window.location.href}`)
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer")
  }

  if (layout === "rail") {
    const pop = (i: number) => ({
      initial: { opacity: 0, scale: 0.4 },
      animate: { opacity: 1, scale: 1 },
      transition: { type: "spring" as const, stiffness: 420, damping: 20, delay: 0.8 + i * 0.12 },
    })
    return (
      <div className="flex flex-col items-center gap-3">
        <motion.span {...pop(0)} className="text-[10px] font-semibold uppercase tracking-widest text-foreground/50 [writing-mode:vertical-rl] rotate-180" role="status">
          {copied ? "Copied" : "Share"}
        </motion.span>
        <motion.button {...pop(1)} type="button" onClick={copyLink} className={`${button} bg-background`} aria-label="Copy article link">
          {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
        </motion.button>
        <motion.button {...pop(2)} type="button" onClick={shareOnWhatsApp} className={`${button} bg-background`} aria-label="Share on WhatsApp">
          <MessageCircle className="h-4 w-4" />
        </motion.button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-widest text-foreground/50" role="status">
        {copied ? "Link copied" : "Share"}
      </span>
      <button type="button" onClick={copyLink} className={button} aria-label="Copy article link">
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
      </button>
      <button type="button" onClick={shareOnWhatsApp} className={button} aria-label="Share on WhatsApp">
        <MessageCircle className="h-4 w-4" />
      </button>
    </div>
  )
}
