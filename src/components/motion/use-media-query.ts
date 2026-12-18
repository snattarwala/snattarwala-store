"use client"

import { useSyncExternalStore } from "react"

/**
 * Subscribes to a CSS media query. Returns `false` during SSR and the first
 * client render, so desktop-only effects never cause a hydration mismatch.
 */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener("change", onChange)
      return () => mql.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

/** Desktop pointer with real hover and no reduced-motion request: safe for parallax. */
export const FINE_POINTER_DESKTOP = "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
