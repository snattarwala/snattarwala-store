"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image, { type ImageProps } from "next/image"
import { cn } from "@/lib/utils"

/** Shared logic: "sharp" once the image has loaded and has been on screen. */
function useBlurUp() {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [inView, setInView] = useState(false)

  const setRef = useCallback((node: HTMLImageElement | null) => {
    imgRef.current = node
    // Cached images can finish before React attaches onLoad.
    if (node?.complete && node.naturalWidth > 0) setLoaded(true)
  }, [])

  useEffect(() => {
    const el = imgRef.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { setRef, setLoaded, state: loaded && inView ? "sharp" : "soft" }
}

/**
 * Plain `<img>` version of BlurUpImage, for images on hosts that are not set
 * up for `next/image` (e.g. blog covers uploaded through the admin).
 */
export function BlurUpImg({ className, onLoad, onError, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
  const { setRef, setLoaded, state } = useBlurUp()
  return (
    <img
      {...props}
      alt={alt}
      ref={setRef}
      onLoad={(event) => {
        setLoaded(true)
        onLoad?.(event)
      }}
      onError={(event) => {
        // Never leave a broken image blurred.
        setLoaded(true)
        onError?.(event)
      }}
      data-state={state}
      className={cn("blur-up", className)}
    />
  )
}

/**
 * Drop-in `next/image` that starts soft (`blur(14px) scale(1.1)`) and focuses
 * once the file has loaded *and* the image has scrolled into view.
 * Renders no wrapper, so `fill` images keep working: give the parent
 * `relative overflow-hidden` as usual.
 */
export function BlurUpImage({ className, onLoad, alt, ...props }: ImageProps) {
  const { setRef, setLoaded, state } = useBlurUp()
  return (
    <Image
      {...props}
      alt={alt}
      ref={setRef}
      onLoad={(event) => {
        setLoaded(true)
        onLoad?.(event)
      }}
      data-state={state}
      className={cn("blur-up", className)}
    />
  )
}
