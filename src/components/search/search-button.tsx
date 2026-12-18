"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { usePathname } from "next/navigation"
import { AnimatePresence } from "framer-motion"
import { Search } from "lucide-react"
import { loadSearchProducts } from "@/lib/search"
import { SearchModal } from "./search-modal"

/** Navbar search icon together with the popup it opens. */
export function SearchButton() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  // Close when the page changes, for example with the browser Back button.
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        // Start loading early so suggestions appear without a wait.
        onPointerEnter={() => loadSearchProducts()}
        className="cursor-pointer text-foreground/80 hover:text-foreground p-3 md:p-2 transition-colors"
        aria-label="Search"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <Search className="h-5 w-5" />
      </button>

      {/* Rendered on <body>: the blurred header would otherwise trap the popup inside it. */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && <SearchModal onClose={() => setIsOpen(false)} />}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
