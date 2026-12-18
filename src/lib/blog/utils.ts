import type { BlogPost, BlogPostInput, BlogSortOrder } from "./types"

export const BLOG_TIME_ZONE = "Asia/Kolkata"

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/, "")
}

/** "November 28, 2026", always in Indian time. */
export function formatBlogDate(iso: string | null): string {
  if (!iso) return ""
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: BLOG_TIME_ZONE,
  })
}

export function formatBlogDateTime(iso: string | null): string {
  if (!iso) return ""
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: BLOG_TIME_ZONE,
  })
}

/** Plain text of a Markdown string. */
export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*•·▪]|\d{1,3}[.)])\s+/gm, "")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

export function makeExcerpt(markdown: string, limit = 165): string {
  const text = stripMarkdown(markdown)
  if (text.length <= limit) return text
  const cut = text.slice(0, limit)
  const lastSpace = cut.lastIndexOf(" ")
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:]+$/, "")}...`
}

export function getReadMinutes(
  post: Pick<BlogPostInput, "readMinutes" | "content" | "takeaways" | "faqs">
): number {
  if (post.readMinutes) return post.readMinutes
  const text = [
    stripMarkdown(post.content),
    ...post.takeaways,
    ...post.faqs.map((faq) => `${faq.question} ${faq.answer}`),
  ].join(" ")
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

/** True when visitors can see the article. */
export function isLive(post: Pick<BlogPostInput, "status" | "publishedAt">, now = Date.now()): boolean {
  return post.status === "published" && !!post.publishedAt && new Date(post.publishedAt).getTime() <= now
}

export function getDisplayStatus(post: Pick<BlogPostInput, "status" | "publishedAt">) {
  if (post.status === "draft") return "draft" as const
  return isLive(post) ? ("published" as const) : ("scheduled" as const)
}

export function sortPosts<T extends Pick<BlogPost, "publishedAt" | "title">>(posts: T[], order: BlogSortOrder): T[] {
  const direction = order === "newest" ? -1 : 1
  const time = (post: T) => (post.publishedAt ? new Date(post.publishedAt).getTime() : 0)
  return [...posts].sort((a, b) => direction * (time(a) - time(b)) || a.title.localeCompare(b.title))
}

/** Initials for the round author badge: "SN AttarWala" becomes "SN". */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "SN"
  if (/^[A-Z]{2,3}$/.test(words[0])) return words[0]
  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("")
}

// Spaces, control characters and backslashes can disguise another website's address.
const UNSAFE_URL_CHARACTERS = /[\s\\\u0000-\u001f\u007f]/

/** A link inside this site, or a normal web, email or phone link. */
export function isSafeLink(url: string): boolean {
  if (!url || UNSAFE_URL_CHARACTERS.test(url)) return false
  if (url.startsWith("#")) return true
  if (url.startsWith("/")) return !url.startsWith("//")
  return /^(https?:\/\/|mailto:|tel:)/i.test(url)
}

export function isSafeImageUrl(url: string): boolean {
  return isSafeLink(url) && (url.startsWith("/") || /^https?:\/\//i.test(url))
}
