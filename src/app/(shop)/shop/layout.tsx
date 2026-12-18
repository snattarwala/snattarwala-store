import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Shop All Attars, Perfumes & Bakhoor | SN AttarWala",
  description: "Browse SN AttarWala's full collection of authentic attars, alcohol-free perfume oils, luxury perfumes and bakhoor from Mumbai.",
  alternates: { canonical: "/shop" },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
