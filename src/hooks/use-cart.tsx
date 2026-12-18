"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"

export type CartItem = {
  id: string // cart item id
  productId: string
  name: string
  price: number
  imageUrl: string
  quantity: number
  size?: string
  bottleType?: string
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: Omit<CartItem, "id">) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  isCartOpen: boolean
  setIsCartOpen: (isOpen: boolean) => void
  cartTotal: number
  cartCount: number
  /** True once the bag saved in this browser has been read. */
  isCartLoaded: boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const supabase = createClient()
  // Becomes true once the saved bag has been read, so an empty bag is never saved over it.
  const [hasLoaded, setHasLoaded] = useState(false)

  // For this prototype, we'll just use localStorage if not logged in.
  // In a full production app, you would sync this with the Supabase `cart_items` table.
  useEffect(() => {
    const savedCart = localStorage.getItem("ittar_cart")
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (e) {
        console.error("Failed to parse cart", e)
      }
    }
    setHasLoaded(true)
  }, [])

  useEffect(() => {
    if (!hasLoaded) return
    localStorage.setItem("ittar_cart", JSON.stringify(items))
  }, [items, hasLoaded])

  const addItem = (newItem: Omit<CartItem, "id">) => {
    setItems((currentItems) => {
      const existingItemIndex = currentItems.findIndex(
        (item) => item.productId === newItem.productId && item.size === newItem.size && item.bottleType === newItem.bottleType
      )

      if (existingItemIndex > -1) {
        // Copy the item instead of changing it in place, so the quantity is only added once.
        return currentItems.map((item, index) =>
          index === existingItemIndex ? { ...item, quantity: item.quantity + newItem.quantity } : item
        )
      }

      return [...currentItems, { ...newItem, id: Math.random().toString(36).substring(7) }]
    })
    setIsCartOpen(true)
  }

  const removeItem = (id: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) return
    setItems((currentItems) =>
      currentItems.map((item) => (item.id === id ? { ...item, quantity } : item))
    )
  }

  const clearCart = () => setItems([])

  const cartTotal = items.reduce((total, item) => total + item.price * item.quantity, 0)
  const cartCount = items.reduce((count, item) => count + item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        cartTotal,
        cartCount,
        isCartLoaded: hasLoaded,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
