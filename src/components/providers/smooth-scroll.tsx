"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith("/admin")

  useEffect(() => {
    // Disable smooth-scroll on admin routes to prevent wheel event hijacking
    if (isAdmin) return

    // Visitors who ask for reduced motion get the browser's native scrolling.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.1,
      touchMultiplier: 1.5,
      infinite: false,
      // In-page links such as "#attar-series" glide to their section
      // (Lenis honours each section's scroll-margin).
      anchors: true,
      // Scrollable panels (cart drawer, menus, chat) keep their own wheel scrolling.
      allowNestedScroll: true,
    })

    let rafId: number

    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [isAdmin])

  return <>{children}</>
}
