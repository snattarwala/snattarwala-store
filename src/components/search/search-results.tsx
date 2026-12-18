"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AnimatePresence, motion, MotionConfig } from "framer-motion"
import { ArrowRight, Check, ChevronDown, SearchX } from "lucide-react"
import { Container } from "@/components/layout/container"
import { ProductCard } from "@/components/product/product-card"
import type { PublicProduct } from "@/lib/public-service"
import { getDisplayPrice, loadSearchProducts, searchProducts } from "@/lib/search"

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest Arrivals" },
  { value: "bestselling", label: "Best Selling" },
] as const

type SortValue = (typeof SORT_OPTIONS)[number]["value"]

function sortProducts(products: PublicProduct[], sort: SortValue) {
  const list = [...products]
  if (sort === "price-asc") list.sort((a, b) => getDisplayPrice(a) - getDisplayPrice(b))
  if (sort === "price-desc") list.sort((a, b) => getDisplayPrice(b) - getDisplayPrice(a))
  if (sort === "newest") list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival))
  if (sort === "bestselling") list.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller))
  return list
}

export function SearchResults() {
  const searchParams = useSearchParams()
  const query = (searchParams.get("q") || "").trim()
  const isNewArrivals = !query && searchParams.get("new") === "1"

  const [products, setProducts] = useState<PublicProduct[] | null>(null)
  const [sort, setSort] = useState<SortValue>("relevance")
  const [isSortOpen, setIsSortOpen] = useState(false)

  useEffect(() => {
    loadSearchProducts().then(setProducts)
  }, [])

  const results = useMemo(() => {
    const all = products || []
    const found = isNewArrivals ? all.filter((p) => p.isNewArrival) : searchProducts(all, query)
    return sortProducts(found, sort)
  }, [products, query, isNewArrivals, sort])

  const title = isNewArrivals ? "New Arrivals" : query ? `Results for “${query}”` : "Search"
  const sortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-background pb-24 md:pb-16">
        {/* Heading */}
        <section className="border-b border-border/50 bg-secondary/30 py-10 md:py-14">
          <Container>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="min-w-0"
              >
                <h1 className="font-heading text-3xl font-bold tracking-tight break-words md:text-5xl">{title}</h1>
                <p className="mt-3 text-sm text-foreground/60" role="status">
                  {products === null
                    ? "Searching…"
                    : `Found ${results.length} ${results.length === 1 ? "product" : "products"}`}
                </p>
              </motion.div>

              {results.length > 1 && (
                <div
                  className="relative self-start sm:self-auto"
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setIsSortOpen(false)
                  }}
                  onKeyDown={(e) => e.key === "Escape" && setIsSortOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    aria-expanded={isSortOpen}
                    className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium transition-colors hover:border-accent"
                  >
                    Sort by: {sortLabel}
                    <ChevronDown className={`h-4 w-4 transition-transform ${isSortOpen ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {isSortOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="absolute left-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-lg border border-border/60 bg-card shadow-lg sm:left-auto sm:right-0"
                      >
                        {SORT_OPTIONS.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => {
                              setSort(option.value)
                              setIsSortOpen(false)
                            }}
                            className="flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors hover:bg-secondary"
                          >
                            <span className={sort === option.value ? "font-semibold text-accent" : ""}>{option.label}</span>
                            {sort === option.value && <Check className="h-4 w-4 text-accent" />}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </Container>
        </section>

        {/* Products */}
        <Container className="pt-10">
          {products === null ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="aspect-[3/5] animate-pulse rounded-lg bg-secondary/60" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="py-16 text-center">
              <SearchX className="mx-auto h-10 w-10 text-foreground/30" />
              <p className="mt-4 text-foreground/70">
                {query || isNewArrivals
                  ? "We couldn't find any matching products. Try another word."
                  : "Use the search icon at the top to find a fragrance."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((product, index) => (
                <motion.div
                  key={`${query}-${product.id}`}
                  layout="position"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: Math.min(index, 8) * 0.06 }}
                  className="flex [&>*]:w-full"
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}

          {products !== null && (
            <div className="mt-12 text-center">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2 rounded-lg bg-primary px-7 py-3.5 text-xs font-semibold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90"
              >
                View All Products
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          )}
        </Container>
      </div>
    </MotionConfig>
  )
}
