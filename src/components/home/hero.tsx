"use client"

import { useState, useRef, useEffect, type CSSProperties } from "react"
import { Container } from "@/components/layout/container"
import { motion, useMotionValue, useScroll, useSpring, useTransform, type Variants } from "framer-motion"
import Link from "next/link"
import { getImageProps } from "next/image"
import { ArrowRight, Droplet, Clock, Truck } from "lucide-react"
import { LUXE_EASE } from "@/components/motion/reveal"
import { Magnetic } from "@/components/motion/effects"
import { ParticleField, Smoke } from "@/components/motion/particles"
import { useMediaQuery, FINE_POINTER_DESKTOP } from "@/components/motion/use-media-query"
import type { PublicProduct } from "@/lib/public-service"

/* --------------------------------------------------------------------------
   Banner artwork (art-directed: split 16:9 on tablet/desktop, 4:5 on phones)
   -------------------------------------------------------------------------- */

const HERO_ALT = "SN AttarWala attars and Ameer Al Oudh Bakhoor on a gold-ringed display"
const common = { alt: HERO_ALT, sizes: "100vw" }
const {
  props: { srcSet: desktopSrcSet },
} = getImageProps({ ...common, width: 1920, height: 1080, src: "/hero/home-banner-split.jpg" })
const {
  props: { srcSet: mobileSrcSet, ...mobileImgProps },
} = getImageProps({
  ...common,
  width: 1080,
  height: 1350,
  src: "/hero/home-banner-mobile.jpg",
  // The banner is the LCP image. Eager-loading must be set here, not only on
  // the <img>: Next.js checks these options for its LCP warning. Inside
  // <picture> the browser still fetches just the one source it picks.
  loading: "eager",
  fetchPriority: "high",
})

/**
 * Shop-the-look hotspots. Positions are % of the artwork (desktop split image /
 * mobile image), so they stay pinned to the bottles at any size. A hotspot only
 * renders when a real, active product matches `match`; add more once the
 * owner confirms which products the other two bottles are.
 */
const HOTSPOTS: { id: string; match: RegExp; desktop: [number, number]; mobile: [number, number] }[] = [
  { id: "ameer-al-oudh", match: /ameer\s*al\s*ou?dh/i, desktop: [49.5, 62], mobile: [12.5, 76] },
  { id: "khamra", match: /khamra/i, desktop: [90.5, 50], mobile: [80.5, 60] },
]

/* --------------------------------------------------------------------------
   Copy motion
   -------------------------------------------------------------------------- */

const headline: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.8 } },
}

const word: Variants = {
  hidden: { y: "110%", opacity: 0 },
  visible: { y: "0%", opacity: 1, transition: { duration: 1.1, ease: LUXE_EASE } },
}

const fadeUp = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 1, delay, ease: LUXE_EASE } },
})

function Word({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom">
      <motion.span variants={word} className={`inline-block ${className ?? ""}`}>
        {children}
      </motion.span>
    </span>
  )
}

/* --------------------------------------------------------------------------
   Hotspot
   -------------------------------------------------------------------------- */

function Hotspot({
  product,
  desktop,
  mobile,
  index,
  open,
  onToggle,
}: {
  product: PublicProduct
  desktop: [number, number]
  mobile: [number, number]
  index: number
  open: boolean
  onToggle: (open: boolean) => void
}) {
  // Flip the tooltip to the left for dots near the right edge.
  const flipDesktop = desktop[0] > 70
  const flipMobile = mobile[0] > 60
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 2.2 + index * 0.25, type: "spring", stiffness: 380, damping: 18 }}
      className="hero-hotspot absolute z-20 -translate-x-1/2 -translate-y-1/2 left-[var(--hx-m)] top-[var(--hy-m)] md:left-[var(--hx-d)] md:top-[var(--hy-d)]"
      style={
        {
          "--hx-m": `${mobile[0]}%`,
          "--hy-m": `${mobile[1]}%`,
          "--hx-d": `${desktop[0]}%`,
          "--hy-d": `${desktop[1]}%`,
        } as CSSProperties
      }
      onPointerEnter={(e) => e.pointerType === "mouse" && onToggle(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onToggle(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${product.name}: show details`}
        onClick={() => onToggle(!open)}
        onFocus={() => onToggle(true)}
        className="relative flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="hotspot-ring absolute inset-2 rounded-full border border-[#E8C872]/80" />
        <span className="relative h-3 w-3 rounded-full bg-[#E8C872] shadow-[0_0_12px_3px_rgba(232,200,114,0.65)] ring-2 ring-white/80" />
      </button>

      <motion.div
        initial={false}
        animate={open ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
        transition={{ duration: 0.25, ease: LUXE_EASE }}
        style={{ pointerEvents: open ? "auto" : "none" }}
        className={`absolute top-1/2 w-52 -translate-y-1/2 rounded-xl border border-white/20 bg-black/45 p-3.5 text-left text-white shadow-2xl backdrop-blur-md ${
          flipMobile ? "right-12" : "left-12"
        } ${flipDesktop ? "md:left-auto md:right-12" : "md:right-auto md:left-12"}`}
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#E8C872]">{product.category}</p>
        <p className="mt-1 font-heading text-base leading-snug">{product.name}</p>
        <Link
          href={`/product/${product.slug}`}
          tabIndex={open ? 0 : -1}
          onBlur={() => onToggle(false)}
          className="group mt-2 inline-flex min-h-[32px] items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-white/90 hover:text-[#E8C872]"
        >
          View <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </motion.div>
    </motion.div>
  )
}

/* --------------------------------------------------------------------------
   Hero
   -------------------------------------------------------------------------- */

export function Hero({
  products = [],
  showVideo = false,
}: {
  /** Real catalogue, used only to resolve the shop-the-look hotspots. */
  products?: PublicProduct[]
  /** Plays the previous hero film over the banner on desktop (poster = banner). */
  showVideo?: boolean
}) {
  const [isVideoLoaded, setIsVideoLoaded] = useState(false)
  const [openHotspot, setOpenHotspot] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const parallaxOn = useMediaQuery(FINE_POINTER_DESKTOP)

  // Scroll-linked depth (desktop only): artwork drifts slower than the page
  // while the copy lifts away and fades.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] })
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"])
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0])

  // Subtle mouse parallax (≤10 px) on the artwork.
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const px = useSpring(mouseX, { stiffness: 60, damping: 20, mass: 0.6 })
  const py = useSpring(mouseY, { stiffness: 60, damping: 20, mass: 0.6 })

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!parallaxOn || e.pointerType !== "mouse" || !sectionRef.current) return
    const rect = sectionRef.current.getBoundingClientRect()
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * -20)
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * -20)
  }
  const resetPointer = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  useEffect(() => {
    if (!showVideo) return
    if (videoRef.current && videoRef.current.readyState >= 3) {
      setIsVideoLoaded(true)
      videoRef.current.play().catch(() => {})
    }
  }, [showVideo])

  // Close an open hotspot when tapping anywhere else.
  useEffect(() => {
    if (!openHotspot) return
    const close = (e: PointerEvent) => {
      if (!(e.target as Element | null)?.closest?.(".hero-hotspot")) setOpenHotspot(null)
    }
    document.addEventListener("pointerdown", close)
    return () => document.removeEventListener("pointerdown", close)
  }, [openHotspot])

  const handleVideoReady = () => {
    setIsVideoLoaded(true)
    videoRef.current?.play().catch(() => {
      // Autoplay may be restricted in some browsers/power saving modes
    })
  }

  const hotspots = HOTSPOTS.flatMap((h) => {
    const product = products.find((p) => h.match.test(p.name))
    return product ? [{ ...h, product }] : []
  })

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className="hero-v2 relative w-full overflow-hidden bg-[#0b0906] text-white md:h-[92vh] md:min-h-[620px] md:max-h-[1080px]"
    >
      {/* ── Artwork ─────────────────────────────────────────────────────── */}
      <motion.div
        style={parallaxOn ? { y: mediaY } : undefined}
        className="hero-art-frame relative w-full overflow-hidden md:absolute md:inset-0"
      >
        <div className="hero-art-box relative aspect-[4/5] w-full">
          <motion.div style={parallaxOn ? { x: px, y: py } : undefined} className="absolute inset-0">
            <div className="hero-kenburns absolute inset-0">
              <picture>
                <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
                <source media="(max-width: 767px)" srcSet={mobileSrcSet} />
                {/* eslint-disable-next-line jsx-a11y/alt-text -- art-directed <picture> from getImageProps; alt comes from props */}
                <img
                  {...mobileImgProps}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </picture>

              {showVideo && (
                <video
                  ref={videoRef}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  poster="/hero/home-banner-split.jpg"
                  onCanPlayThrough={handleVideoReady}
                  onPlaying={() => setIsVideoLoaded(true)}
                  className={`absolute inset-0 hidden h-full w-full object-cover transition-opacity duration-1000 ease-out md:block ${
                    isVideoLoaded ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <source src="/hero-video-optimized.mp4" type="video/mp4" />
                  <source src="/hero-video.mp4" type="video/mp4" />
                </video>
              )}

              {/* Bakhoor smoke rising from the jar */}
              <Smoke className="left-[2%] top-[38%] h-[30%] w-[22%] md:left-[43%] md:top-[18%] md:w-[13%]" height={170} />

              {/* Light sweep across the bottles (right half only) */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-full overflow-hidden mix-blend-screen md:w-1/2">
                <span className="hero-sweep absolute inset-y-[-10%] left-0 w-[200px]" />
              </div>

              {!showVideo &&
                hotspots.map((h, i) => (
                  <Hotspot
                    key={h.id}
                    product={h.product}
                    desktop={h.desktop}
                    mobile={h.mobile}
                    index={i}
                    open={openHotspot === h.id}
                    onToggle={(open) => setOpenHotspot(open ? h.id : (cur) => (cur === h.id ? null : cur))}
                  />
                ))}
            </div>
          </motion.div>
        </div>

        {/* Legibility: dark fall-off on the left (desktop) / bottom (mobile) */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent from-55% to-[#0b0906] md:bg-gradient-to-r md:from-[#0b0906]/85 md:from-0% md:via-[#0b0906]/35 md:via-45% md:to-transparent md:to-70%" />
        <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_70%_55%,transparent_45%,rgba(0,0,0,0.5)_100%)] md:block" />
      </motion.div>

      {/* Gold dust over everything */}
      <ParticleField variant="dust" count={40} seed={3} className="z-10" />

      {/* Cinematic letterbox bars (120 px) that retract on load */}
      <div aria-hidden="true" className="letterbox-v2 letterbox-v2-top pointer-events-none absolute inset-x-0 top-0 z-30 h-[120px] bg-black" />
      <div aria-hidden="true" className="letterbox-v2 letterbox-v2-bottom pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[120px] bg-black" />

      {/* ── Copy ────────────────────────────────────────────────────────── */}
      <motion.div
        style={parallaxOn ? { y: contentY, opacity: contentOpacity } : undefined}
        className="relative z-20 -mt-16 md:mt-0 md:h-full"
      >
        <Container className="flex pb-14 md:h-full md:items-center md:pb-0">
          <motion.div initial="hidden" animate="visible" className="w-full space-y-6 md:max-w-[45%] md:space-y-5 xl:space-y-7">
            <motion.span
              variants={{
                hidden: { opacity: 0, letterSpacing: "0.05em" },
                visible: { opacity: 1, letterSpacing: "0.42em", transition: { duration: 1.6, delay: 0.5, ease: LUXE_EASE } },
              }}
              className="flex items-center gap-4 whitespace-nowrap text-[11px] font-semibold uppercase text-[#E8C872] md:text-xs"
            >
              <motion.span
                variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1, transition: { duration: 1.2, delay: 1, ease: LUXE_EASE } } }}
                className="block h-px w-8 origin-left bg-accent"
              />
              SN AttarWala · Mumbai
            </motion.span>

            <motion.h1
              variants={headline}
              aria-label="Discover Your Signature Scent"
              className="font-heading text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-[3.75rem] xl:text-[4.25rem] 2xl:text-[5rem]"
            >
              <span aria-hidden="true">
                <Word>Discover</Word> <Word>Your</Word> <br />
                <Word className="italic font-light text-gold-shimmer">Signature</Word>{" "}
                <Word className="italic font-light text-gold-shimmer">Scent</Word>
              </span>
            </motion.h1>

            <motion.p variants={fadeUp(1.35)} className="max-w-md text-base font-light leading-relaxed text-white/80 md:text-lg">
              Premium fragrances curated for those who leave an unforgettable impression.
            </motion.p>

            <motion.div variants={fadeUp(1.6)} className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Magnetic className="w-full sm:w-auto">
                <Link
                  href="/shop"
                  className="btn-sheen flex min-h-[48px] w-full items-center justify-center bg-accent px-8 py-4 text-center text-sm font-semibold uppercase tracking-wide text-black shadow-[0_10px_30px_rgba(201,162,63,0.35)] transition-colors hover:bg-[#E8C872] sm:w-auto"
                >
                  Shop Collection
                </Link>
              </Magnetic>
              <Magnetic className="w-full sm:w-auto">
                <Link
                  href="/collections"
                  className="btn-sheen flex min-h-[48px] w-full items-center justify-center border border-white/80 bg-transparent px-8 py-4 text-center text-sm font-medium uppercase tracking-wide text-white backdrop-blur-xs transition-colors hover:bg-white/10 sm:w-auto"
                >
                  Explore Collections
                </Link>
              </Magnetic>
              <Link
                href="#attar-series"
                className="group flex min-h-[44px] items-center justify-center gap-2 px-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#E8C872] sm:justify-start"
              >
                <span className="link-underline">Attar Series</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.ul
              variants={fadeUp(1.85)}
              className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[11px] uppercase tracking-[0.14em] text-white/65"
            >
              <li className="flex items-center gap-1.5">
                <Droplet className="h-3.5 w-3.5 text-accent" /> 100% Non-Alcoholic
              </li>
              <li className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-accent" /> 12+ hr longevity
              </li>
              <li className="flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-accent" /> Free shipping above ₹999
              </li>
            </motion.ul>
          </motion.div>
        </Container>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        style={parallaxOn ? { opacity: contentOpacity } : undefined}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-8 z-20 hidden justify-center md:flex"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.4, duration: 1 }}
          className="flex flex-col items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-white/60"
        >
          Scroll
          <span className="relative block h-12 w-px overflow-hidden bg-white/15">
            <span className="scroll-cue absolute inset-0 bg-accent" />
          </span>
        </motion.div>
      </motion.div>
    </section>
  )
}
