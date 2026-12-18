import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create Account | SN AttarWala",
  description: "Create an SN AttarWala account for faster checkout and order tracking.",
  alternates: { canonical: "/signup" },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
