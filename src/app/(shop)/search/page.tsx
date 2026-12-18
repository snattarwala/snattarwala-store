import { Suspense } from "react"
import type { Metadata } from "next"
import { SearchResults } from "@/components/search/search-results"

export const metadata: Metadata = {
  alternates: { canonical: "/search" },
  title: "Search | SN AttarWala",
  description: "Search attars, perfumes and bakhoor at SN AttarWala.",
  robots: { index: false, follow: true },
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <SearchResults />
    </Suspense>
  )
}
