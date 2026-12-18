"use client"

import { Container } from "@/components/layout/container"
import { ProductCard } from "@/components/product/product-card"
import { Filter, SlidersHorizontal, ChevronDown, Check, X } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { getPublicProducts, PublicProduct } from "@/lib/public-service"
import { LUXE_EASE } from "@/components/motion/reveal"

// "attars" -> "Attars", "men" -> "Men" (matches how categories / genders are stored)
const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()

/** Native checkbox (same props, same behaviour) with a gold tick that draws itself in. */
function TickBox({ className, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <span className="relative inline-flex h-4 w-4 shrink-0">
      <input
        type="checkbox"
        {...rest}
        className={`tick-box h-4 w-4 cursor-pointer appearance-none rounded-sm border border-border bg-background transition-colors checked:border-accent checked:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${className ?? ""}`}
      />
      <svg viewBox="0 0 16 16" aria-hidden="true" className="tick-draw pointer-events-none absolute inset-0 h-4 w-4 text-black">
        <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'bestselling'

function ShopContent() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get("category")
  const genderParam = searchParams.get("gender")

  const [mounted, setMounted] = useState(false)
  const [allProducts, setAllProducts] = useState<PublicProduct[]>([])
  const [products, setProducts] = useState<PublicProduct[]>([])
  const [sortBy, setSortBy] = useState<SortOption>('featured')
  const [isSortOpen, setIsSortOpen] = useState(false)
  const [isFilterOpenMobile, setIsFilterOpenMobile] = useState(false)

  // Filters State
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory.charAt(0).toUpperCase() + initialCategory.slice(1)] : []
  )
  const [selectedGenders, setSelectedGenders] = useState<string[]>(genderParam ? [capitalize(genderParam)] : [])
  const [selectedFamilies, setSelectedFamilies] = useState<string[]>([])
  const [selectedNotes, setSelectedNotes] = useState<string[]>([])
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])
  const [selectedBottleTypes, setSelectedBottleTypes] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState<number>(10000)
  const [inStockOnly, setInStockOnly] = useState(false)

  // Follow the address when it changes while the shop is already open
  // (e.g. footer "For Him" / "For Her" links or a category link from the menu).
  useEffect(() => {
    setSelectedCategories(initialCategory ? [initialCategory.charAt(0).toUpperCase() + initialCategory.slice(1)] : [])
  }, [initialCategory])

  useEffect(() => {
    setSelectedGenders(genderParam ? [capitalize(genderParam)] : [])
  }, [genderParam])

  useEffect(() => {
    setMounted(true)
    getPublicProducts().then(data => {
      setAllProducts(data)
    })
  }, [])

  useEffect(() => {
    // Apply Filters
    let filtered = [...allProducts]

    if (selectedCategories.length > 0) {
      filtered = filtered.filter(p => selectedCategories.includes(p.category))
    }
    if (selectedGenders.length > 0) {
      filtered = filtered.filter(p => p.gender && selectedGenders.includes(p.gender))
    }
    if (selectedFamilies.length > 0) {
      filtered = filtered.filter(p => p.fragranceFamily && selectedFamilies.includes(p.fragranceFamily))
    }
    if (selectedNotes.length > 0) {
      filtered = filtered.filter(p => p.fragranceNotes?.some(note => selectedNotes.includes(note)))
    }
    if (selectedSizes.length > 0) {
      filtered = filtered.filter(p =>
        p.sizes?.some(s => selectedSizes.includes(s)) ||
        p.variants?.some(v => selectedSizes.includes(v.size))
      )
    }
    if (selectedBottleTypes.length > 0) {
      filtered = filtered.filter(p => {
        const types = p.variants?.map(v => v.bottleType).filter(Boolean) as string[] || []
        return types.some(t => selectedBottleTypes.some(selected => t.toLowerCase().includes(selected.toLowerCase())))
      })
    }
    filtered = filtered.filter(p => p.price <= priceRange)
    if (inStockOnly) {
      filtered = filtered.filter(p => p.inStock !== false)
    }

    // Apply Sorting
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0))
        break
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'bestselling':
        filtered.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0))
        break
      case 'featured':
      default:
        filtered.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0))
        break
    }

    setProducts(filtered)
  }, [allProducts, selectedCategories, selectedGenders, selectedFamilies, selectedNotes, selectedSizes, selectedBottleTypes, priceRange, inStockOnly, sortBy])

  const toggleFilter = (setState: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setState(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value])
  }

  const clearAllFilters = () => {
    setSelectedCategories([])
    setSelectedGenders([])
    setSelectedFamilies([])
    setSelectedNotes([])
    setSelectedSizes([])
    setSelectedBottleTypes([])
    setPriceRange(10000)
    setInStockOnly(false)
  }

  // Chips for every active filter; removing one calls the same toggles as the sidebar.
  const activeChips: { key: string; label: string; remove: () => void }[] = [
    ...selectedCategories.map((v) => ({ key: `c-${v}`, label: v, remove: () => toggleFilter(setSelectedCategories, v) })),
    ...selectedGenders.map((v) => ({ key: `g-${v}`, label: v, remove: () => toggleFilter(setSelectedGenders, v) })),
    ...selectedFamilies.map((v) => ({ key: `f-${v}`, label: v, remove: () => toggleFilter(setSelectedFamilies, v) })),
    ...selectedNotes.map((v) => ({ key: `n-${v}`, label: v, remove: () => toggleFilter(setSelectedNotes, v) })),
    ...selectedSizes.map((v) => ({ key: `s-${v}`, label: v, remove: () => toggleFilter(setSelectedSizes, v) })),
    ...selectedBottleTypes.map((v) => ({ key: `b-${v}`, label: v, remove: () => toggleFilter(setSelectedBottleTypes, v) })),
    ...(priceRange < 10000 ? [{ key: "price", label: `Up to ₹${priceRange.toLocaleString("en-IN")}`, remove: () => setPriceRange(10000) }] : []),
    ...(inStockOnly ? [{ key: "stock", label: "In Stock Only", remove: () => setInStockOnly(false) }] : []),
  ]

  const sortOptions: { value: SortOption, label: string }[] = [
    { value: 'featured', label: 'Featured' },
    { value: 'newest', label: 'Newest Arrivals' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'bestselling', label: 'Best Selling' },
  ]

  // Extract unique notes and families for dynamic filters
  const allNotes = Array.from(new Set(allProducts.flatMap(p => p.fragranceNotes || []))).sort()
  const allFamilies = Array.from(new Set(allProducts.map(p => p.fragranceFamily).filter(Boolean))) as string[]

  return (
    <div className="py-12 bg-background min-h-screen">
      <Container>
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 border-b border-border/50 pb-8">
          <div className="text-center md:text-left">
            <div className="overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.h1
                  key={selectedCategories.length === 1 ? selectedCategories[0] : 'all'}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.5, ease: LUXE_EASE }}
                  className="font-heading text-4xl md:text-5xl font-bold tracking-tight"
                >
                  {selectedCategories.length === 1 ? selectedCategories[0] : 'All Fragrances'}
                </motion.h1>
              </AnimatePresence>
            </div>
            <p className="text-foreground/50 mt-3 text-sm uppercase tracking-widest font-medium">
              Showing {products.length} products
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-4 mt-8 md:mt-0 w-full md:w-auto justify-between md:justify-end">
            <button
              className="md:hidden flex items-center space-x-2 text-xs font-semibold uppercase tracking-widest border border-border px-4 py-3 rounded-sm hover:bg-secondary transition-colors"
              onClick={() => setIsFilterOpenMobile(!isFilterOpenMobile)}
            >
              <Filter className="w-4 h-4" />
              <span>Filter</span>
            </button>

            <div
              className="relative"
              // Close the menu when focus leaves it or Escape is pressed.
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setIsSortOpen(false)
              }}
              onKeyDown={(e) => e.key === "Escape" && setIsSortOpen(false)}
            >
              <button
                className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-widest border border-border px-6 py-3 rounded-sm hover:bg-secondary hover:border-accent transition-colors"
                onClick={() => setIsSortOpen(!isSortOpen)}
                aria-expanded={isSortOpen}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Sort by: {sortOptions.find(o => o.value === sortBy)?.label}</span>
                <ChevronDown className={`w-4 h-4 ml-2 transition-transform duration-300 ${isSortOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
              {isSortOpen && (
                <motion.div
                  initial={{ opacity: 0, scaleY: 0.6, y: -6 }}
                  animate={{ opacity: 1, scaleY: 1, y: 0 }}
                  exit={{ opacity: 0, scaleY: 0.7, y: -6 }}
                  transition={{ duration: 0.25, ease: LUXE_EASE }}
                  className="absolute right-0 top-full mt-2 w-56 bg-card border border-border/50 shadow-lg rounded-sm z-50 overflow-hidden origin-top"
                >
                  {sortOptions.map((option, optionIndex) => (
                    <motion.button
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: 0.05 + optionIndex * 0.04, ease: LUXE_EASE }}
                      key={option.value}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-secondary transition-colors flex items-center justify-between"
                      onClick={() => {
                        setSortBy(option.value)
                        setIsSortOpen(false)
                      }}
                    >
                      <span className={sortBy === option.value ? 'font-semibold text-accent' : ''}>{option.label}</span>
                      {sortBy === option.value && <Check className="w-4 h-4 text-accent" />}
                    </motion.button>
                  ))}
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col md:flex-row gap-12">
          {/* Sidebar Filters */}
          <aside className={`${isFilterOpenMobile ? 'block' : 'hidden'} md:block w-full md:w-64 shrink-0 space-y-10`}>

            {/* Category Filter */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-5 tracking-tight border-b border-border/30 pb-2">Category</h3>
              <ul className="space-y-3 text-sm text-foreground/80">
                {['Attars', 'Perfumes', 'Bakhoor'].map(cat => (
                  <li key={cat} className="flex items-center justify-between hover:text-accent cursor-pointer group">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <TickBox
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleFilter(setSelectedCategories, cat)}
                      />
                      <span className="group-hover:text-accent transition-colors">{cat}</span>
                    </label>
                    <span className="text-xs text-foreground/40">{allProducts.filter(p => p.category === cat).length}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Gender Filter */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-5 tracking-tight border-b border-border/30 pb-2">Gender</h3>
              <ul className="space-y-3 text-sm text-foreground/80">
                {['Men', 'Women', 'Unisex'].map(gender => (
                  <li key={gender} className="flex items-center space-x-3 hover:text-accent cursor-pointer group">
                    <TickBox
                      checked={selectedGenders.includes(gender)}
                      onChange={() => toggleFilter(setSelectedGenders, gender)}
                    />
                    <span className="group-hover:text-accent transition-colors">{gender}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Fragrance Family */}
            {allFamilies.length > 0 && (
              <div>
                <h3 className="font-heading font-semibold text-lg mb-5 tracking-tight border-b border-border/30 pb-2">Fragrance Family</h3>
                <ul className="space-y-3 text-sm text-foreground/80">
                  {allFamilies.map(family => (
                    <li key={family} className="flex items-center space-x-3 hover:text-accent cursor-pointer group">
                      <TickBox
                        checked={selectedFamilies.includes(family)}
                        onChange={() => toggleFilter(setSelectedFamilies, family)}
                      />
                      <span className="group-hover:text-accent transition-colors">{family}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Fragrance Notes */}
            {allNotes.length > 0 && (
              <div>
                <h3 className="font-heading font-semibold text-lg mb-5 tracking-tight border-b border-border/30 pb-2">Fragrance Notes</h3>
                <div className="flex flex-wrap gap-2">
                  {allNotes.slice(0, 15).map(note => (
                    <button
                      key={note}
                      onClick={() => toggleFilter(setSelectedNotes, note)}
                      className={`px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider rounded-full border transition-all ${
                        selectedNotes.includes(note)
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-border/60 text-foreground/60 hover:border-accent hover:text-accent'
                      }`}
                    >
                      {note}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bottle Sizes */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-4 tracking-tight border-b border-border/30 pb-2">Bottle Size</h3>
              <div className="flex flex-wrap gap-1.5">
                {["3ml", "6ml", "12ml", "25ml", "30ml", "50ml", "100ml"].map(size => {
                  const isSelected = selectedSizes.includes(size)
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleFilter(setSelectedSizes, size)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-sm border transition-all ${
                        isSelected
                          ? "border-foreground bg-foreground text-background font-bold shadow-xs"
                          : "border-border/60 text-foreground/70 hover:border-accent hover:text-accent"
                      }`}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Bottle Types */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-4 tracking-tight border-b border-border/30 pb-2">Bottle Type</h3>
              <div className="flex flex-wrap gap-1.5">
                {["Spray", "Roll-On", "Glass Dipstick", "Pocket Atomizer", "Crystal Decanter"].map(bType => {
                  const isSelected = selectedBottleTypes.includes(bType)
                  return (
                    <button
                      key={bType}
                      type="button"
                      onClick={() => toggleFilter(setSelectedBottleTypes, bType)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-sm border transition-all ${
                        isSelected
                          ? "border-accent bg-accent/20 text-accent font-bold shadow-xs ring-1 ring-accent"
                          : "border-border/60 text-foreground/70 hover:border-accent hover:text-accent"
                      }`}
                    >
                      {bType}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-5 tracking-tight border-b border-border/30 pb-2">Max Price</h3>
              <div className="space-y-4">
                <input
                  type="range"
                  min="500"
                  max="10000"
                  step="500"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-accent"
                />
                <div className="flex justify-between text-xs font-medium uppercase tracking-widest text-foreground/60">
                  <span>₹500</span>
                  <span className="text-foreground">Up to ₹{priceRange.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Availability */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-5 tracking-tight border-b border-border/30 pb-2">Availability</h3>
              <label className="flex items-center space-x-3 cursor-pointer group text-sm text-foreground/80">
                <TickBox
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                />
                <span className="group-hover:text-accent transition-colors">In Stock Only</span>
              </label>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1 min-w-0">
            <AnimatePresence initial={false}>
              {activeChips.length > 0 && (
                <motion.div
                  key="active-filters"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: LUXE_EASE }}
                  className="overflow-hidden"
                >
                  <div className="mb-6 flex flex-wrap items-center gap-2">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {activeChips.map((chip) => (
                        <motion.button
                          key={chip.key}
                          layout
                          type="button"
                          onClick={chip.remove}
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          aria-label={`Remove filter ${chip.label}`}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent/20"
                        >
                          {chip.label}
                          <X className="h-3 w-3" />
                        </motion.button>
                      ))}
                      <motion.button
                        key="clear-all"
                        layout
                        type="button"
                        onClick={clearAllFilters}
                        className="ml-1 min-h-[32px] px-2 text-xs font-semibold uppercase tracking-widest text-foreground/60 underline-offset-4 hover:text-accent hover:underline"
                      >
                        Clear all
                      </motion.button>
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border/50 rounded-lg bg-secondary/10">
                <p className="text-xl font-heading font-medium mb-4">No products found</p>
                <p className="text-foreground/60 text-sm mb-8">Try adjusting your filters to see more results.</p>
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-3 border border-accent text-accent text-xs font-semibold uppercase tracking-widest hover:bg-accent hover:text-primary-foreground transition-colors rounded-sm"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                {/* Cards glide to their new places when filters or sorting change */}
                <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {products.map((product, index) => (
                      <motion.div
                        key={product.id}
                        layout="position"
                        initial={{ opacity: 0, y: 30, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
                        transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.05, ease: LUXE_EASE }}
                        className="flex [&>*]:w-full"
                      >
                        <ProductCard product={product} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>

                {/* Pagination Placeholder */}
                {products.length >= 10 && (
                  <div className="mt-20 flex justify-center border-t border-border/30 pt-12">
                    <button className="px-10 py-4 bg-transparent border border-border text-xs font-semibold uppercase tracking-widest hover:border-accent hover:text-accent transition-colors rounded-sm">
                      Load More Products
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="py-32 text-center text-xs uppercase tracking-widest font-medium">Loading Catalogue...</div>}>
      <ShopContent />
    </Suspense>
  )
}
