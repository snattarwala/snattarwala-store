import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Forgot Password | SN AttarWala",
  description: "Reset the password for your SN AttarWala account.",
  alternates: { canonical: "/forgot-password" },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
