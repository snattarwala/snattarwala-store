"use client"

import { useEffect } from "react"
import { useCart } from "@/hooks/use-cart"
import { motion, AnimatePresence } from "framer-motion"
import { X, Minus, Plus, ShoppingBag } from "lucide-react"
import Link from "next/link"

const EASE = [0.22, 1, 0.36, 1] as const

export function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, removeItem, updateQuantity, cartTotal } = useCart()

  // While the bag is open: stop the page behind from scrolling and let Escape close it.
  useEffect(() => {
    if (!isCartOpen) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = "hidden"
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsCartOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      root.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [isCartOpen, setIsCartOpen])

  return (
    // AnimatePresence stays mounted so the drawer can play its closing animation.
    <AnimatePresence>
      {isCartOpen && (
        <motion.div key="cart" className="fixed inset-0 z-50" data-lenis-prevent>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.05 } }}
            transition={{ duration: 0.35 }}
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 24, mass: 0.9 }}
            className="absolute inset-y-0 right-0 w-full max-w-md bg-background shadow-2xl flex flex-col border-l border-border/50"
          >
            {/* Fills the gap at the right edge while the spring overshoots */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-full w-16 bg-background" />
            {/* Gold edge light */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-accent/70 to-transparent" />

            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border/50">
              <h2 className="font-heading text-xl font-bold flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5" />
                <span>Your Bag</span>
                <motion.span
                  key={items.length}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="text-sm font-sans font-normal text-foreground/50 bg-secondary px-2 py-0.5 rounded-full ml-2"
                >
                  {items.length}
                </motion.span>
              </h2>
              <button
                onClick={() => setIsCartOpen(false)}
                aria-label="Close bag"
                className="p-2 hover:bg-secondary rounded-full transition-all duration-300 hover:rotate-90"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-6">
              {items.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-4"
                >
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <ShoppingBag className="w-12 h-12 text-muted-foreground" />
                  </motion.div>
                  <p className="text-lg font-medium">Your bag is empty</p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="link-underline text-accent hover:text-accent/80 font-medium"
                  >
                    Continue Shopping
                  </button>
                </motion.div>
              ) : (
                <ul className="space-y-6">
                  <AnimatePresence initial={true}>
                    {items.map((item, index) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.55, delay: 0.2 + Math.min(index, 6) * 0.06, ease: EASE } }}
                        exit={{ opacity: 0, x: 60, height: 0, marginTop: 0, transition: { duration: 0.35, ease: EASE } }}
                        className="flex space-x-4"
                      >
                        {/* Item Image */}
                        <div className="w-24 h-24 bg-secondary rounded-md overflow-hidden shrink-0">
                          <img
                            src={item.imageUrl || "/placeholder.jpg"}
                            alt={item.name}
                            className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                          />
                        </div>

                        {/* Item Details */}
                        <div className="flex-1 flex flex-col">
                          <div className="flex justify-between items-start">
                            <Link
                              href={`/product/${item.productId}`}
                              onClick={() => setIsCartOpen(false)}
                              className="font-medium hover:text-accent transition-colors line-clamp-1"
                            >
                              {item.name}
                            </Link>
                            <button
                              onClick={() => removeItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="text-foreground/40 hover:text-destructive transition-all p-1 hover:rotate-90"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          {(item.size || item.bottleType) && (
                            <p className="text-xs text-foreground/60 font-medium">
                              {[item.size, item.bottleType].filter(Boolean).join(" • ")}
                            </p>
                          )}

                          <div className="mt-auto flex items-center justify-between">
                            {/* Quantity Control */}
                            <div className="flex items-center border border-border rounded-sm">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="px-2 py-1 text-foreground/60 hover:text-foreground active:scale-90 transition-transform"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="relative w-8 overflow-hidden text-center text-sm font-medium">
                                <AnimatePresence mode="popLayout" initial={false}>
                                  <motion.span
                                    key={item.quantity}
                                    initial={{ y: -12, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: 12, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="inline-block"
                                  >
                                    {item.quantity}
                                  </motion.span>
                                </AnimatePresence>
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="px-2 py-1 text-foreground/60 hover:text-foreground active:scale-90 transition-transform"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="font-semibold">
                              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer */}
            <AnimatePresence>
              {items.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.25, ease: EASE } }}
                  exit={{ opacity: 0, y: 30 }}
                  className="border-t border-border/50 p-6 bg-secondary/20"
                >
                  <div className="flex justify-between text-lg font-semibold mb-6">
                    <span>Subtotal</span>
                    <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-sm text-foreground/60 mb-6">
                    Shipping and taxes calculated at checkout.
                  </p>
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="btn-sheen w-full block text-center bg-primary text-primary-foreground py-4 font-medium uppercase tracking-widest text-sm hover:bg-primary/90 transition-colors"
                  >
                    Checkout
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
