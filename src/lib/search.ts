import { getPublicProducts, type PublicProduct } from "@/lib/public-service"

// Spellings that shoppers use interchangeably.
const ALIASES: Record<string, string> = {
  oudh: "oud",
  aoud: "oud",
  ittar: "attar",
  itar: "attar",
  itr: "attar",
  bakhur: "bakhoor",
}

function toWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((word) => ALIASES[word] || ALIASES[word.replace(/s$/, "")] || word)
}

// Match the start of a word, so "men" does not match "women".
function matches(words: string[], term: string): boolean {
  const singular = term.length > 3 ? term.replace(/s$/, "") : term
  return words.some((word) => word.startsWith(term) || word.startsWith(singular))
}

/** Products that match every word of the query, best match first. */
export function searchProducts(products: PublicProduct[], query: string): PublicProduct[] {
  const terms = toWords(query)
  if (terms.length === 0) return []
  const phrase = terms.join(" ")

  return products
    .map((product) => {
      const name = toWords(product.name)
      const fields: [string[], number][] = [
        [name, 10],
        [toWords(`${product.category} ${product.series || ""} ${product.gender || ""}`), 5],
        [toWords(`${product.fragranceFamily || ""} ${(product.fragranceNotes || []).join(" ")}`), 3],
        [toWords(`${product.shortDescription || ""} ${product.description || ""} ${product.sku || ""}`), 1],
      ]

      let score = 0
      for (const term of terms) {
        const best = fields.find(([words]) => matches(words, term))
        if (!best) return null
        score += best[1]
      }
      if (name.join(" ").startsWith(phrase)) score += 20
      return { product, score }
    })
    .filter((result): result is { product: PublicProduct; score: number } => result !== null)
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
    .map((result) => result.product)
}

/** The price shown on product cards: that of the default size. */
export function getDisplayPrice(product: PublicProduct): number {
  const variant = product.variants?.find((v) => v.isDefault) || product.variants?.[0]
  return variant?.price ?? product.price
}

const CACHE_MS = 60_000
let cache: { at: number; request: Promise<PublicProduct[]> } | null = null

/** Shared product list, so the popup and results page do not refetch on every open. */
export function loadSearchProducts(): Promise<PublicProduct[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.request

  const request = getPublicProducts().then((products) => {
    // An empty list usually means the request failed, so try again next time.
    if (products.length === 0) cache = null
    return products
  })
  cache = { at: Date.now(), request }
  return request
}
