"use client"

import { motion, type Variants } from "framer-motion"
import { Container } from "@/components/layout/container"
import { LUXE_EASE } from "@/components/motion/reveal"
import type { BlogSettings } from "@/lib/blog/types"

const wordVariants: Variants = {
  hidden: { y: "110%", opacity: 0 },
  visible: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: LUXE_EASE } },
}

function Words({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {text.split(/\s+/).filter(Boolean).map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <motion.span variants={wordVariants} className={`inline-block ${className ?? ""}`}>
            {word}&nbsp;
          </motion.span>
        </span>
      ))}
    </>
  )
}

/** Banner copy and image come from blog settings in admin. */
export function BlogBanner({ settings }: { settings: BlogSettings }) {
  const { bannerImage, bannerEyebrow, bannerTitle, bannerSubtitle } = settings
  if (!bannerImage && !bannerEyebrow && !bannerTitle && !bannerSubtitle) return null

  // "Attar Guides, Rituals & Heritage": the phrase after the first comma is
  // set in italic gold. Titles without a comma render as one phrase.
  const commaAt = bannerTitle.indexOf(",")
  const lead = commaAt > 0 ? bannerTitle.slice(0, commaAt + 1) : bannerTitle
  const accent = commaAt > 0 ? bannerTitle.slice(commaAt + 1).trim() : ""

  return (
    <section className="relative flex min-h-[300px] items-center overflow-hidden bg-slate-950 text-white md:min-h-[420px]">
      {bannerImage && (
        <img
          src={bannerImage}
          alt=""
          fetchPriority="high"
          className="kenburns-loop absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/30" />
      <Container className="relative py-14">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }}
          className="max-w-2xl"
        >
          {bannerEyebrow && (
            <motion.p
              variants={{
                hidden: { opacity: 0, letterSpacing: "0.05em" },
                visible: { opacity: 1, letterSpacing: "0.3em", transition: { duration: 1.2, ease: LUXE_EASE } },
              }}
              className="text-xs font-bold uppercase text-accent"
            >
              {bannerEyebrow}
            </motion.p>
          )}
          {bannerTitle && (
            <h1 aria-label={bannerTitle} className="mt-4 font-heading text-4xl font-bold leading-tight break-words md:text-6xl">
              <span aria-hidden="true">
                <Words text={lead} />
                {accent && <Words text={accent} className="italic font-light text-gold-shimmer" />}
              </span>
            </h1>
          )}
          <motion.div
            variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1, transition: { duration: 1, ease: LUXE_EASE } } }}
            className="mt-5 h-0.5 w-16 origin-left bg-accent"
          />
          {bannerSubtitle && (
            <motion.p
              variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: LUXE_EASE } } }}
              className="mt-5 max-w-xl text-sm leading-7 text-white/80 break-words md:text-base"
            >
              {bannerSubtitle}
            </motion.p>
          )}
        </motion.div>
      </Container>
    </section>
  )
}
