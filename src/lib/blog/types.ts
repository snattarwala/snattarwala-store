export type BlogStatus = "draft" | "published"
export type BlogSortOrder = "oldest" | "newest"

export interface BlogFaq {
  question: string
  answer: string
}

/** Everything an admin can edit on an article. */
export interface BlogPostInput {
  title: string
  slug: string
  category: string
  excerpt: string
  content: string
  coverImage: string
  coverAlt: string
  author: string
  tags: string[]
  takeaways: string[]
  faqs: BlogFaq[]
  closingText: string
  ctaLabel: string
  ctaLink: string
  seoTitle: string
  metaDescription: string
  focusKeyword: string
  /** Leave empty to calculate it from the article length. */
  readMinutes: number | null
  status: BlogStatus
  publishedAt: string | null
}

export interface BlogPost extends BlogPostInput {
  id: string
  createdAt: string
  updatedAt: string
}

export interface BlogSettings {
  bannerImage: string
  bannerEyebrow: string
  bannerTitle: string
  bannerSubtitle: string
  listHeading: string
  sortOrder: BlogSortOrder
}
