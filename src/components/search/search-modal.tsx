"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion, MotionConfig, useIsPresent, type Variants } from "framer-motion"
import { ArrowRight, CornerDownLeft, Search, X } from "lucide-react"
import type { PublicProduct } from "@/lib/public-service"
import { getDisplayPrice, loadSearchProducts, searchProducts } from "@/lib/search"

const POPULAR_SEARCHES = ["Attar", "Oud", "Perfume", "Bakhoor", "Musk", "Rose", "Amber"]
const MAX_SUGGESTIONS = 4
const EASE = [0.22, 1, 0.36, 1] as const

const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.4, delay: 0.12 } },
}

const panelVariants: Variants = {
  hidden: { opacity: 0, scale: 0.94, y: 18, filter: "blur(6px)" },
  visible: { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.35, ease: EASE } },
  // The popup dissolves: it turns soft and see-through before disappearing.
  exit: { opacity: 0, scale: 0.97, y: 6, filter: "blur(8px)", transition: { duration: 0.5, ease: "easeIn" } },
}

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, delay: index * 0.05, ease: EASE },
  }),
  // Lower rows fade first.
  exit: (index: number) => ({
    opacity: 0,
    transition: { duration: 0.22, delay: (MAX_SUGGESTIONS - 1 - index) * 0.06 },
  }),
}

/** Smoothly grows and shrinks the popup as its content changes. */
function AnimatedHeight({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | "auto">("auto")

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <motion.div
      initial={false}
      animate={{ height }}
      transition={{ duration: 0.3, ease: EASE }}
      className="overflow-hidden"
    >
      <div ref={ref} className="relative">{children}</div>
    </motion.div>
  )
}

export function SearchModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const isNavigating = useRef(false)
  // False while the closing animation plays.
  const isOpen = useIsPresent()
  const [query, setQuery] = useState("")
  const [products, setProducts] = useState<PublicProduct[] | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  // True once the shopper picks a row with the arrow keys or the mouse.
  const [hasPicked, setHasPicked] = useState(false)

  const trimmed = query.trim()
  const suggestions = useMemo(
    () => searchProducts(products || [], trimmed).slice(0, MAX_SUGGESTIONS),
    [products, trimmed]
  )
  const popular = useMemo(() => {
    const available = POPULAR_SEARCHES.filter((term) => searchProducts(products || [], term).length > 0)
    return (available.length > 0 ? available : POPULAR_SEARCHES).slice(0, 5)
  }, [products])
  const newArrival = products?.find((p) => p.isNewArrival)

  useEffect(() => {
    loadSearchProducts().then(setProducts)
  }, [])

  // Focus the input, stop the page behind from scrolling, and restore both on close.
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = "hidden"
    inputRef.current?.focus()
    return () => {
      root.style.overflow = previousOverflow
      if (!isNavigating.current) previousFocus?.focus({ preventScroll: true })
    }
  }, [])

  const go = (href: string) => {
    isNavigating.current = true
    onClose()
    router.push(href)
  }

  const showResults = () => {
    if (trimmed) go(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setActiveIndex(0)
    setHasPicked(false)
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault()
      onClose()
      return
    }

    // Keep keyboard focus inside the popup.
    if (event.key === "Tab") {
      const items = panelRef.current?.querySelectorAll<HTMLElement>("input, button")
      if (!items?.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
      return
    }

    if (event.target !== inputRef.current || suggestions.length === 0) return

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      // The first press of Down confirms the highlighted first row, then moves on.
      setActiveIndex((index) =>
        !hasPicked && step === 1 ? 0 : (index + step + suggestions.length) % suggestions.length
      )
      setHasPicked(true)
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    // A row the shopper picked opens that product. Otherwise show all results.
    if (hasPicked && suggestions[activeIndex]) {
      go(`/product/${suggestions[activeIndex].slug}`)
    } else {
      showResults()
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial="hidden"
        animate="visible"
        exit="exit"
        onKeyDown={handleKeyDown}
        className="fixed inset-0 z-[110] flex items-start justify-center px-0 pt-0 sm:px-4 sm:pt-[14vh]"
        data-lenis-prevent
      >
        <motion.div
          variants={overlayVariants}
          onClick={onClose}
          aria-hidden="true"
          className="absolute inset-0 bg-black/55 backdrop-blur-[6px]"
        />

        <motion.div
          ref={panelRef}
          variants={panelVariants}
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
          className="relative w-full max-w-none overflow-hidden rounded-b-3xl border-x-0 border-b border-t-0 border-accent/20 pt-[env(safe-area-inset-top)] sm:max-w-lg sm:rounded-3xl sm:border sm:pt-0 bg-card text-card-foreground shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
        >
          <div className="max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain p-4 sm:max-h-[76vh] sm:p-5">
            <form
              onSubmit={handleSubmit}
              role="search"
              className="flex items-center gap-3 rounded-2xl border border-transparent bg-secondary/50 px-4 transition-colors focus-within:border-accent/60"
            >
              <button type="submit" aria-label="Show all results" className="text-foreground/80 hover:text-accent">
                <Search className="h-5 w-5" />
              </button>
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Search for products..."
                aria-label="Search for products"
                aria-controls="search-suggestions"
                aria-activedescendant={suggestions.length ? `search-option-${activeIndex}` : undefined}
                autoComplete="off"
                spellCheck={false}
                className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-foreground/45"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="-mr-1 rounded-full p-1.5 text-foreground/70 transition-all hover:rotate-90 hover:bg-secondary hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            <AnimatedHeight>
              <AnimatePresence mode="popLayout" initial={false}>
                {!trimmed ? (
                  <motion.div
                    key="discover"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    className="pt-5"
                  >
                    <h2 className="px-1 font-sans text-sm font-semibold tracking-normal">Popular Searches</h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {popular.map((term, index) => (
                        <motion.button
                          key={term}
                          type="button"
                          custom={index}
                          variants={rowVariants}
                          initial="hidden"
                          animate="visible"
                          onClick={() => {
                            handleQueryChange(term)
                            inputRef.current?.focus()
                          }}
                          className="rounded-full bg-secondary/60 px-4 py-2 text-xs font-medium transition-colors hover:bg-accent/20 hover:text-foreground"
                        >
                          {term}
                        </motion.button>
                      ))}
                    </div>

                    <div className="mt-5 border-t border-border/60 pt-4">
                      <button
                        type="button"
                        onClick={() => go(newArrival ? "/search?new=1" : "/shop")}
                        className="group flex w-full items-center gap-4 rounded-2xl bg-secondary/40 p-3 text-left transition-colors hover:bg-accent/10"
                      >
                        <img
                          src={newArrival?.imageUrl || "/categories/attars.jpg"}
                          alt=""
                          className="h-16 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">New Arrivals</span>
                          <span className="block text-xs text-foreground/60">Explore the latest collection</span>
                        </span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all group-hover:translate-x-0.5 group-hover:bg-accent group-hover:text-accent-foreground">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="suggestions"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    className="pt-5"
                  >
                    <h2 className="px-1 font-sans text-sm font-semibold tracking-normal">Suggestions</h2>

                    {products === null ? (
                      <div className="mt-2 space-y-1" role="status" aria-label="Loading suggestions">
                        {[0, 1, 2].map((i) => (
                          <div key={i} className="flex animate-pulse items-center gap-4 p-2">
                            <div className="h-14 w-14 rounded-xl bg-secondary" />
                            <div className="space-y-2">
                              <div className="h-3 w-36 rounded bg-secondary" />
                              <div className="h-3 w-16 rounded bg-secondary" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : suggestions.length === 0 ? (
                      <div className="px-1 py-6 text-center" role="status">
                        <p className="text-sm text-foreground/70 break-words">No products found for “{trimmed}”.</p>
                        <button
                          type="button"
                          onClick={() => go("/shop")}
                          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
                        >
                          Browse all fragrances <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <ul id="search-suggestions" role="listbox" aria-label="Suggestions" className="mt-2 space-y-1">
                        <AnimatePresence mode="popLayout">
                          {suggestions.map((product, index) => {
                            const isActive = index === activeIndex
                            return (
                              <motion.li
                                key={product.id}
                                layout="position"
                                custom={index}
                                variants={rowVariants}
                                initial="hidden"
                                animate={isOpen ? "visible" : "exit"}
                                exit="exit"
                                id={`search-option-${index}`}
                                role="option"
                                aria-selected={isActive}
                              >
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  onMouseMove={() => {
                                    setActiveIndex(index)
                                    setHasPicked(true)
                                  }}
                                  onClick={() => go(`/product/${product.slug}`)}
                                  className="relative flex w-full items-center gap-4 rounded-2xl p-2 text-left"
                                >
                                  {isActive && (
                                    <motion.span
                                      layoutId="search-highlight"
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                      transition={{
                                        layout: { type: "spring", stiffness: 500, damping: 40 },
                                        // The first highlight appears just after the rows.
                                        opacity: { duration: 0.25, delay: hasPicked ? 0 : 0.25 },
                                      }}
                                      className="absolute inset-0 rounded-2xl bg-secondary/70"
                                    />
                                  )}
                                  <img
                                    src={product.imageUrl}
                                    alt=""
                                    className="relative h-14 w-14 shrink-0 rounded-xl bg-secondary object-cover"
                                  />
                                  <span className="relative min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium">{product.name}</span>
                                    <span className="mt-0.5 block text-sm text-foreground/65">
                                      ₹{getDisplayPrice(product).toLocaleString("en-IN")}
                                    </span>
                                  </span>
                                  {isActive && (
                                    <motion.span
                                      initial={{ opacity: 0, scale: 0.85 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      transition={{ duration: 0.2, delay: hasPicked ? 0 : 0.3 }}
                                      aria-hidden="true"
                                      className="relative mr-1 hidden shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-md sm:flex"
                                    >
                                      <CornerDownLeft className="h-3.5 w-3.5" /> Enter
                                    </motion.span>
                                  )}
                                </button>
                              </motion.li>
                            )
                          })}
                        </AnimatePresence>
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </AnimatedHeight>
          </div>
        </motion.div>
      </motion.div>
    </MotionConfig>
  )
}
