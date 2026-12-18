import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign In | SN AttarWala",
  description: "Sign in to your SN AttarWala account to view orders, wishlist and saved addresses.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
