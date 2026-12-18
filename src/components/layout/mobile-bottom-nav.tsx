"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Grid, ShoppingBag, User } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { useCart } from "@/hooks/use-cart"

export function MobileBottomNav() {
  const pathname = usePathname()
  const { cartCount, setIsCartOpen } = useCart()

  const navItems = [
    {
      label: "Home",
      icon: Home,
      href: "/",
      isActive: pathname === "/",
    },
    {
      label: "Collections",
      icon: Grid,
      href: "/shop",
      isActive: pathname === "/shop" || pathname.startsWith("/product/"),
    },
    {
      label: "Account",
      icon: User,
      href: "/account",
      isActive: pathname.startsWith("/account") || pathname === "/login",
    },
  ]

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-lg border-t border-border pb-safe">
      <div className="flex justify-around items-center h-16 px-4">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`relative flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-300 active:scale-90 ${
                item.isActive ? "text-accent" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.isActive && (
                <motion.span
                  layoutId="mobile-nav-indicator"
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-wide uppercase">{item.label}</span>
            </Link>
          )
        })}
        <button
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center justify-center w-full h-full space-y-1 text-muted-foreground hover:text-foreground relative active:scale-90 transition-transform"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.35, 1] }}
                  exit={{ scale: 0 }}
                  transition={{ duration: 0.45 }}
                  className="absolute -top-1.5 -right-1.5 bg-accent text-primary text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <span className="text-[10px] font-medium tracking-wide uppercase">Cart</span>
        </button>
      </div>
    </div>
  )
}
