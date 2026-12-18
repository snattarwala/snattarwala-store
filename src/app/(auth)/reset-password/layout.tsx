import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Reset Password | SN AttarWala",
  description: "Choose a new password for your SN AttarWala account.",
  alternates: { canonical: "/reset-password" },
  robots: { index: false, follow: true },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
