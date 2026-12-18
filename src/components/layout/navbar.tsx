"use client"

import Link from "next/link"
import { User, Heart, ShoppingBag, Menu, X, ChevronDown, ArrowRight } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { Container } from "./container"
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from "framer-motion"
import { useCart } from "@/hooks/use-cart"
import { SearchButton } from "@/components/search/search-button"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/blog", label: "Blog" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

/** Mega-menu columns: every link points at an existing collections / shop URL. */
const MEGA_COLUMNS = [
  {
    title: "Attar Series",
    href: "/collections",
    links: [
      { href: "/collections?series=golden-series", label: "Golden Series" },
      { href: "/collections?series=diamond-series", label: "Diamond Series" },
      { href: "/collections?series=luxury-series", label: "Luxury Series" },
    ],
  },
  {
    title: "Perfume Flacons",
    href: "/collections?series=perfumes",
    links: [
      { href: "/collections?category=for-him", label: "For Him" },
      { href: "/collections?category=for-her", label: "For Her" },
      { href: "/collections?category=unisex", label: "Unisex" },
    ],
  },
  {
    title: "Bakhoor",
    href: "/shop?category=bakhoor",
    links: [
      { href: "/shop?category=bakhoor", label: "Royal Bakhoor" },
      { href: "/shop?category=attars", label: "All Attars" },
      { href: "/collections", label: "All Collections" },
    ],
  },
]

const EASE = [0.22, 1, 0.36, 1] as const
const OPEN_DELAY = 150
const CLOSE_DELAY = 200

function CollectionsMegaMenu({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  const schedule = (next: boolean) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), next ? OPEN_DELAY : CLOSE_DELAY)
  }

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  // Close after navigating.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <div
      ref={wrapRef}
      className="static"
      onPointerEnter={(e) => e.pointerType === "mouse" && schedule(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && schedule(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false)
          wrapRef.current?.querySelector<HTMLButtonElement>("button[aria-controls]")?.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) schedule(false)
      }}
    >
      <div className="flex items-center gap-0.5">
        <Link
          href="/collections"
          aria-current={active ? "page" : undefined}
          className={`relative py-2 uppercase transition-colors duration-300 ${
            active ? "text-foreground" : "text-foreground/80 hover:text-foreground link-underline"
          }`}
        >
          Collections
          {active && (
            <motion.span
              layoutId="nav-active-underline"
              className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-accent"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            />
          )}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="collections-mega-menu"
          aria-label="Show collections menu"
          onClick={() => setOpen((o) => !o)}
          className="flex h-8 w-6 items-center justify-center text-foreground/60 hover:text-accent"
        >
          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="collections-mega-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="absolute inset-x-0 top-full z-40 border-b border-accent/20 bg-background shadow-[0_24px_50px_-20px_rgba(0,0,0,0.25)]"
          >
            <Container className="grid grid-cols-4 gap-8 py-8">
              {MEGA_COLUMNS.map((col, ci) => (
                <motion.div
                  key={col.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.04 * ci, ease: EASE }}
                >
                  <Link
                    href={col.href}
                    className="mb-4 block font-heading text-base font-bold normal-case tracking-normal text-foreground hover:text-accent"
                  >
                    {col.title}
                  </Link>
                  <ul className="space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.href + link.label}>
                        <Link
                          href={link.href}
                          className="group inline-flex items-center gap-2 text-sm normal-case tracking-normal text-foreground/70 transition-colors hover:text-accent"
                        >
                          <span className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-3" />
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.12, ease: EASE }}
              >
                <Link href="/shop" className="group relative block h-full min-h-[150px] overflow-hidden rounded-md">
                  <img
                    src="/categories/perfumes.jpg"
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-[#E8C872]">Just in</span>
                    <span className="mt-1 flex items-center gap-2 font-heading text-lg normal-case tracking-normal">
                      New Arrivals
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              </motion.div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = useState(false)
  const { cartCount, setIsCartOpen } = useCart()
  const pathname = usePathname()

  // The header turns into frosted glass with a soft shadow once the page scrolls.
  const { scrollY } = useScroll()
  const [isScrolled, setIsScrolled] = useState(false)
  useMotionValueEvent(scrollY, "change", (y) => setIsScrolled(y > 24))

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname?.startsWith(`${href}/`)

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  // Escape closes the drawer.
  useEffect(() => {
    if (!isMobileMenuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsMobileMenuOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isMobileMenuOpen])

  const drawerItem = {
    hidden: { opacity: 0, x: -24 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE } },
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-500 ${
        isScrolled
          ? "border-accent/20 bg-background/90 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.18)]"
          : "border-border/40 bg-background/80"
      }`}
    >
      <Container>
        <div className="flex h-20 items-center justify-between">
          {/* Mobile Menu Button */}
          <button
            className="lg:hidden flex h-11 w-11 items-center justify-center -ml-2 text-foreground/80 hover:text-foreground"
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isMobileMenuOpen ? "close" : "open"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="block"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </motion.span>
            </AnimatePresence>
          </button>

          {/* Logo */}
          <div className="flex-1 lg:flex-none flex justify-center lg:justify-start">
            <Link href="/" className="group flex items-center md:space-x-3">
              {/* Logo Image: Instant high-priority paint without hydration pop-in */}
              <img
                src="/logo.png"
                alt="SN AttarWala"
                width={160}
                height={80}
                fetchPriority="high"
                decoding="sync"
                loading="eager"
                className="h-14 w-auto md:h-10 object-contain dark:invert transition-transform duration-500 group-hover:scale-105"
              />
              {/* Brand Name Text: shown when there is room beside the menu */}
              <span className="font-heading text-2xl font-bold tracking-wider uppercase hidden md:inline-block lg:hidden xl:inline-block">
                SN AttarWala
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center lg:space-x-4 xl:space-x-8 text-sm font-medium tracking-wide">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href)
              if (link.href === "/collections") {
                return <CollectionsMegaMenu key={link.href} active={!!active} />
              }
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-2 uppercase transition-colors duration-300 ${
                    active ? "text-foreground" : "text-foreground/80 hover:text-foreground link-underline"
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-accent"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Icons */}
          <div className="flex items-center space-x-4">
            <SearchButton />
            <Link href="/account" className="hidden md:block text-foreground/80 hover:text-accent p-2 transition-all duration-300 hover:-translate-y-0.5" aria-label="Account">
              <User className="h-5 w-5" />
            </Link>
            <Link href="/account/wishlist" className="hidden md:block text-foreground/80 hover:text-accent p-2 transition-all duration-300 hover:-translate-y-0.5" aria-label="Wishlist">
              <Heart className="h-5 w-5" />
            </Link>
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={() => setIsCartOpen(true)}
              className="text-foreground/80 hover:text-accent p-3 md:p-2 transition-colors relative"
              aria-label="Cart"
              data-cart-target
            >
              <ShoppingBag className="h-5 w-5" />
              <AnimatePresence>
                {cartCount > 0 && (
                  // Re-keyed on every change so the dot pops each time something is added.
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.8, 1] }}
                    exit={{ scale: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="absolute top-1 right-1 h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_rgba(212,175,55,0.8)]"
                  />
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </Container>

      {/* Mobile drawer (slides in from the left) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={toggleMobileMenu}
              className="lg:hidden fixed inset-x-0 bottom-0 top-full h-[100dvh] bg-black/45 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.div
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="lg:hidden absolute left-0 top-full w-[min(86vw,360px)] h-[calc(100dvh-100%)] bg-background border-r border-border/40 shadow-2xl"
            >
              <div className="h-full overflow-y-auto custom-scrollbar pb-[env(safe-area-inset-bottom)]" data-lenis-prevent>
                <motion.nav
                  initial="hidden"
                  animate="visible"
                  variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}
                  className="flex flex-col px-6 py-6 font-heading text-lg"
                >
                  {NAV_LINKS.map((link) =>
                    link.href === "/collections" ? (
                      <motion.div key={link.href} variants={drawerItem} className="border-b border-border/40">
                        <div className="flex items-center justify-between">
                          <Link
                            href={link.href}
                            onClick={toggleMobileMenu}
                            className={`flex min-h-[48px] flex-1 items-center gap-3 uppercase hover:text-accent transition-colors ${isActive(link.href) ? "text-accent" : ""}`}
                          >
                            {isActive(link.href) && <span className="h-px w-5 bg-accent" />}
                            {link.label}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMobileCollectionsOpen((o) => !o)}
                            aria-expanded={mobileCollectionsOpen}
                            aria-label="Show collections"
                            className="flex h-11 w-11 items-center justify-center text-foreground/60"
                          >
                            <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${mobileCollectionsOpen ? "rotate-180" : ""}`} />
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {mobileCollectionsOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: EASE }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-4 pb-4 pl-2 font-sans">
                                {MEGA_COLUMNS.map((col) => (
                                  <div key={col.title}>
                                    <Link href={col.href} onClick={toggleMobileMenu} className="block text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                                      {col.title}
                                    </Link>
                                    <ul className="mt-1">
                                      {col.links.map((l) => (
                                        <li key={l.href + l.label}>
                                          <Link
                                            href={l.href}
                                            onClick={toggleMobileMenu}
                                            className="flex min-h-[40px] items-center text-sm text-foreground/75 hover:text-accent"
                                          >
                                            {l.label}
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ) : (
                      <motion.div key={link.href} variants={drawerItem} className="border-b border-border/40">
                        <Link
                          href={link.href}
                          onClick={toggleMobileMenu}
                          className={`flex min-h-[48px] items-center gap-3 uppercase hover:text-accent transition-colors ${isActive(link.href) ? "text-accent" : ""}`}
                        >
                          {isActive(link.href) && <span className="h-px w-5 bg-accent" />}
                          {link.label}
                        </Link>
                      </motion.div>
                    )
                  )}

                  <motion.div
                    variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1, transition: { duration: 0.6, ease: EASE } } }}
                    className="h-px w-full bg-border/50 my-4 origin-left"
                  />

                  <motion.div variants={drawerItem}>
                    <Link href="/account" onClick={toggleMobileMenu} className="flex min-h-[48px] items-center hover:text-accent transition-colors">
                      <User className="h-5 w-5 mr-3" /> ACCOUNT
                    </Link>
                  </motion.div>
                  <motion.div variants={drawerItem}>
                    <Link href="/account/wishlist" onClick={toggleMobileMenu} className="flex min-h-[48px] items-center hover:text-accent transition-colors">
                      <Heart className="h-5 w-5 mr-3" /> WISHLIST
                    </Link>
                  </motion.div>
                </motion.nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
