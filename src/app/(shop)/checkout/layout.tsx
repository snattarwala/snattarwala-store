import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Checkout | SN AttarWala",
  description: "Securely complete your SN AttarWala order.",
  alternates: { canonical: "/checkout" },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
