"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { INTRO_SEEN_KEY } from "@/lib/intro"

/** The film fades from black to ivory between these seconds (measured on the file). */
const FADE_TO_IVORY_AT = 4.3
/** If the video stalls or never starts, let the visitor in after this long. */
const SAFETY_TIMEOUT_MS = 9000
/** Length of the overlay's fade-out into the site. */
const EXIT_MS = 800

type Phase = "playing" | "leaving" | "done"

/**
 * Full-screen brand intro shown the first time a visitor enters the store in a
 * browser session. The site underneath stays hidden until the film ends (or
 * the safety timeout fires), then the overlay dissolves into the page.
 *
 * The overlay is rendered on the server so the page never flashes before it.
 * While it plays, the site underneath is `visibility: hidden` (globals.css), so
 * the browser spends no time drawing the page's particles, smoke and entrance
 * animations and the film plays smoothly.
 * Returning visitors are hidden by the inline script in the shop layout, which
 * sets `data-intro-seen` on <html> before the first paint.
 */
export function IntroGate() {
  const [phase, setPhase] = useState<Phase>("playing")
  const [ivory, setIvory] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const finishedRef = useRef(false)

  const finish = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1")
    } catch {}
    setIvory(true)
    setPhase("leaving")
  }, [])

  // Decide on mount whether the intro plays at all, then start the film.
  useEffect(() => {
    const root = document.documentElement
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (root.dataset.introSeen !== undefined || reducedMotion) {
      finishedRef.current = true
      root.dataset.introSeen = ""
      setPhase("done")
      return
    }

    window.scrollTo(0, 0)
    root.style.overflow = "hidden"

    const video = videoRef.current
    // The film may already have finished if the page was slow to hydrate.
    if (video?.ended) finish()
    else video?.play().catch(() => finish())
    const safety = window.setTimeout(finish, SAFETY_TIMEOUT_MS)

    return () => {
      window.clearTimeout(safety)
      root.style.overflow = ""
    }
  }, [finish])

  // Once fading out, release the page and unmount after the transition.
  useEffect(() => {
    if (phase !== "leaving") return
    const root = document.documentElement
    root.style.overflow = ""
    // Show the site again underneath, so the overlay dissolves into it.
    root.dataset.introRevealing = ""
    // Mark as seen only after the fade, so the CSS rule doesn't cut it short.
    const t = window.setTimeout(() => {
      root.dataset.introSeen = ""
      delete root.dataset.introRevealing
      setPhase("done")
    }, EXIT_MS)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === "done") return null

  return (
    <div
      id="sn-intro"
      role="dialog"
      aria-modal="true"
      aria-label="SN AttarWala introduction"
      data-lenis-prevent
      className={`sn-intro fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden ${
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{
        backgroundColor: ivory ? "rgb(246 242 236)" : "#000",
        transition: `opacity ${EXIT_MS}ms ease-out, background-color 700ms ease-out`,
      }}
    >
      <video
        ref={videoRef}
        className="sn-intro-video h-full w-full"
        src="/intro.mp4"
        muted
        playsInline
        autoPlay
        preload="auto"
        aria-hidden="true"
        onTimeUpdate={(e) => {
          if (!ivory && e.currentTarget.currentTime >= FADE_TO_IVORY_AT) setIvory(true)
        }}
        onEnded={finish}
        onError={finish}
      />
    </div>
  )
}
