import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contact Us | SN AttarWala Mumbai Stores",
  description: "Visit SN AttarWala at Janjiker Street near Crawford Market or Mohd Ali Road, Minara Masjid, Mumbai 400003. Call or WhatsApp +91 90823 77314.",
  alternates: { canonical: "/contact" },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
