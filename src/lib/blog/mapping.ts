import type { BlogFaq, BlogPost, BlogPostInput, BlogSettings } from "./types"

/** Database column for every editable field of an article. */
const POST_COLUMNS: Record<keyof BlogPostInput, string> = {
  title: "title",
  slug: "slug",
  category: "category",
  excerpt: "excerpt",
  content: "content",
  coverImage: "cover_image",
  coverAlt: "cover_alt",
  author: "author",
  tags: "tags",
  takeaways: "takeaways",
  faqs: "faqs",
  closingText: "closing_text",
  ctaLabel: "cta_label",
  ctaLink: "cta_link",
  seoTitle: "seo_title",
  metaDescription: "meta_description",
  focusKeyword: "focus_keyword",
  readMinutes: "read_minutes",
  status: "status",
  publishedAt: "published_at",
}

const SETTINGS_COLUMNS: Record<keyof BlogSettings, string> = {
  bannerImage: "banner_image",
  bannerEyebrow: "banner_eyebrow",
  bannerTitle: "banner_title",
  bannerSubtitle: "banner_subtitle",
  listHeading: "list_heading",
  sortOrder: "sort_order",
}

function toFaqs(value: unknown): BlogFaq[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((faq) => faq && typeof faq.question === "string" && typeof faq.answer === "string")
    .map((faq) => ({ question: faq.question, answer: faq.answer }))
}

export function rowToPost(row: any): BlogPost {
  return {
    id: row.id,
    title: row.title ?? "",
    slug: row.slug ?? "",
    category: row.category ?? "",
    excerpt: row.excerpt ?? "",
    content: row.content ?? "",
    coverImage: row.cover_image ?? "",
    coverAlt: row.cover_alt ?? "",
    author: row.author ?? "",
    tags: row.tags ?? [],
    takeaways: row.takeaways ?? [],
    faqs: toFaqs(row.faqs),
    closingText: row.closing_text ?? "",
    ctaLabel: row.cta_label ?? "",
    ctaLink: row.cta_link ?? "",
    seoTitle: row.seo_title ?? "",
    metaDescription: row.meta_description ?? "",
    focusKeyword: row.focus_keyword ?? "",
    readMinutes: row.read_minutes ?? null,
    status: row.status === "published" ? "published" : "draft",
    publishedAt: row.published_at ?? null,
    createdAt: row.created_at ?? "",
    updatedAt: row.updated_at ?? "",
  }
}

export function postToRow(post: BlogPostInput): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(POST_COLUMNS).map(([field, column]) => [column, post[field as keyof BlogPostInput]])
  )
}

export function rowToSettings(row: any, defaults: BlogSettings): BlogSettings {
  if (!row) return defaults
  return {
    bannerImage: row.banner_image ?? "",
    bannerEyebrow: row.banner_eyebrow ?? "",
    bannerTitle: row.banner_title ?? "",
    bannerSubtitle: row.banner_subtitle ?? "",
    listHeading: row.list_heading ?? "",
    sortOrder: row.sort_order === "newest" ? "newest" : "oldest",
  }
}

export function settingsToRow(settings: BlogSettings): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(SETTINGS_COLUMNS).map(([field, column]) => [column, settings[field as keyof BlogSettings]])
  )
}

/** True when the blog tables or image bucket have not been created yet. */
export function isMissingSetup(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false
  return error.code === "PGRST205" || error.code === "42P01" || /bucket not found/i.test(error.message || "")
}
