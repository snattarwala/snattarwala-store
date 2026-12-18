"use client"

/**
 * Purely visual: a round thumbnail flies in an arc from `from` to the visible
 * bag icon (any element marked `data-cart-target`) in about 0.9 s.
 * It never touches cart state and does nothing for reduced-motion visitors.
 */
export function flyToCart(from: Element | null, imageUrl?: string) {
  if (typeof window === "undefined" || !from) return
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  const target = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]")).find((el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"
  })
  if (!target) return

  const start = from.getBoundingClientRect()
  const end = target.getBoundingClientRect()
  const size = 56
  const x0 = start.left + start.width / 2 - size / 2
  const y0 = start.top + start.height / 2 - size / 2
  const dx = end.left + end.width / 2 - size / 2 - x0
  const dy = end.top + end.height / 2 - size / 2 - y0
  // Lift the middle of the path above both points for an arc.
  const lift = Math.min(-120, dy / 2 - 160)

  const dot = document.createElement("div")
  dot.setAttribute("aria-hidden", "true")
  Object.assign(dot.style, {
    position: "fixed",
    left: `${x0}px`,
    top: `${y0}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "9999px",
    zIndex: "200",
    pointerEvents: "none",
    backgroundColor: "#C9A23F",
    backgroundImage: imageUrl ? `url("${imageUrl.replace(/"/g, "%22")}")` : "",
    backgroundSize: "cover",
    backgroundPosition: "center",
    boxShadow: "0 0 0 2px #fff, 0 10px 30px rgba(201,162,63,0.55)",
    willChange: "transform, opacity",
  } satisfies Partial<CSSStyleDeclaration>)
  document.body.appendChild(dot)

  const anim = dot.animate(
    [
      { transform: "translate(0px, 0px) scale(1)", opacity: 1, offset: 0 },
      { transform: `translate(${dx * 0.5}px, ${lift}px) scale(0.85)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.25)`, opacity: 0.6, offset: 1 },
    ],
    { duration: 900, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "forwards" }
  )
  const cleanup = () => dot.remove()
  anim.onfinish = cleanup
  anim.oncancel = cleanup

  // Little bounce on the bag when it "catches" the item.
  target.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }],
    { duration: 350, delay: 850, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  )
}
