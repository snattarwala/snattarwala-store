"use client"

import { useId, useState, type ReactNode } from "react"
import { motion } from "framer-motion"
import { ChevronDown } from "lucide-react"
import { LUXE_EASE } from "./reveal"
import { cn } from "@/lib/utils"

export interface AccordionItem {
  question: ReactNode
  answer: ReactNode
  icon?: ReactNode
}

/**
 * Cards that fade up one by one; each opens with an animated height and a
 * rotating chevron. Answers stay in the HTML for search engines and are
 * exposed to assistive tech through aria-expanded / aria-controls.
 */
export function Accordion({
  items,
  defaultOpen = 0,
  className,
}: {
  items: AccordionItem[]
  /** Index open on load (-1 for none). */
  defaultOpen?: number
  className?: string
}) {
  const [open, setOpen] = useState<number>(defaultOpen)
  const baseId = useId()

  return (
    <div className={cn("space-y-4", className)}>
      {items.map((item, i) => {
        const isOpen = open === i
        const panelId = `${baseId}-panel-${i}`
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: Math.min(i, 6) * 0.06, ease: LUXE_EASE }}
            className={cn(
              "overflow-hidden rounded-xl border bg-secondary/15 transition-colors duration-300",
              isOpen ? "border-accent/50 bg-accent/5" : "border-border/60 hover:border-accent/40"
            )}
          >
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full min-h-[56px] items-center gap-3 p-5 text-left font-heading text-lg font-bold text-foreground md:p-6"
              >
                {item.icon}
                <span className="min-w-0 flex-1">{item.question}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.35, ease: LUXE_EASE }}
                  className="shrink-0 text-accent"
                >
                  <ChevronDown className="h-5 w-5" />
                </motion.span>
              </button>
            </h3>
            {/* Always in the HTML; collapsed panels are inert so they can't be tabbed into. */}
            <motion.div
              id={panelId}
              role="region"
              initial={false}
              animate={isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: LUXE_EASE }}
              className="overflow-hidden"
              inert={!isOpen}
            >
              <div className="px-5 pb-5 md:px-6 md:pb-6">{item.answer}</div>
            </motion.div>
          </motion.div>
        )
      })}
    </div>
  )
}
