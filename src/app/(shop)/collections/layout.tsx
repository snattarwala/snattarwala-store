import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Fragrance Collections | SN AttarWala",
  description: "Explore SN AttarWala's curated fragrance collections: oud, musk, floral and signature attar series crafted in Mumbai.",
  alternates: { canonical: "/collections" },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
