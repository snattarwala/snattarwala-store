"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { AnimatePresence, LayoutGroup, motion } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { BlogPost } from "@/lib/blog/types"
import { LUXE_EASE, SPRING_TAB } from "@/components/motion/reveal"
import { BlogCard } from "./blog-card"

const pageButton =
  "flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-medium transition-colors"

/**
 * Category pills + animated grid for the blog list.
 * Posts are loaded on the server exactly as before; this only filters the
 * list it is given, in the browser. `?category=` is kept in the address so
 * pagination links carry it.
 */
export function BlogList({
  posts,
  pageSize,
  initialPage,
  initialCategory,
}: {
  posts: BlogPost[]
  pageSize: number
  initialPage: number
  initialCategory: string | null
}) {
  // Real categories from the posts, in order of first appearance.
  const categories = useMemo(() => {
    const seen = new Set<string>()
    for (const post of posts) {
      const c = post.category?.trim()
      if (c) seen.add(c)
    }
    return Array.from(seen)
  }, [posts])

  const matchCategory = (value: string | null) =>
    value ? categories.find((c) => c.toLowerCase() === value.toLowerCase()) ?? null : null

  const [category, setCategory] = useState<string | null>(() => matchCategory(initialCategory))
  const [page, setPage] = useState(initialPage)

  const filtered = useMemo(
    () => (category ? posts.filter((p) => p.category?.trim() === category) : posts),
    [posts, category]
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(pageCount, Math.max(1, page))
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const pageLink = (number: number) => {
    const params = new URLSearchParams()
    if (number > 1) params.set("page", String(number))
    if (category) params.set("category", category)
    const q = params.toString()
    return q ? `/blog?${q}` : "/blog"
  }

  const choose = (next: string | null) => {
    setCategory(next)
    setPage(1)
    // Keep the address in step without a navigation or a reload of the posts.
    const params = new URLSearchParams(window.location.search)
    params.delete("page")
    if (next) params.set("category", next)
    else params.delete("category")
    const q = params.toString()
    window.history.replaceState(null, "", q ? `/blog?${q}` : "/blog")
  }

  return (
    <>
      {categories.length > 1 && (
        <LayoutGroup id="blog-categories">
          <div
            role="toolbar"
            aria-label="Filter articles by category"
            className="no-scrollbar -mx-4 mt-8 flex snap-x gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
          >
            {[null, ...categories].map((c, i) => {
              const active = category === c
              return (
                <motion.button
                  key={c ?? "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => choose(c)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + i * 0.05, ease: LUXE_EASE }}
                  className={`relative min-h-[40px] shrink-0 snap-start whitespace-nowrap rounded-full border px-4 text-xs font-semibold transition-colors ${
                    active ? "border-transparent text-black" : "border-border/70 text-foreground/70 hover:border-accent hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span layoutId="blog-category-pill" transition={SPRING_TAB} className="absolute inset-0 rounded-full bg-accent" />
                  )}
                  <span className="relative">{c ?? "All"}</span>
                </motion.button>
              )
            })}
          </div>
        </LayoutGroup>
      )}

      <motion.div layout className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial>
          {visible.map((post, index) => (
            <motion.div
              key={post.id}
              layout
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, delay: Math.min(index, 8) * 0.07, ease: LUXE_EASE } }}
              exit={{ opacity: 0, scale: 0.88, transition: { duration: 0.3, ease: LUXE_EASE } }}
              transition={{ layout: { duration: 0.5, ease: LUXE_EASE } }}
              className="flex [&>*]:w-full"
            >
              <BlogCard post={post} priority={index < 3} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {pageCount > 1 && (
        <nav aria-label="Blog pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {currentPage > 1 && (
            <Link href={pageLink(currentPage - 1)} className={`${pageButton} border-border hover:border-accent`} aria-label="Previous page">
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
            <Link
              key={number}
              href={pageLink(number)}
              aria-current={number === currentPage ? "page" : undefined}
              className={`${pageButton} ${
                number === currentPage ? "border-accent bg-accent text-white" : "border-border hover:border-accent"
              }`}
            >
              {number}
            </Link>
          ))}
          {currentPage < pageCount && (
            <Link href={pageLink(currentPage + 1)} className={`${pageButton} border-border hover:border-accent`} aria-label="Next page">
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </nav>
      )}
    </>
  )
}
