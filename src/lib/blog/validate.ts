import { z } from "zod"
import { isSafeImageUrl, isSafeLink } from "./utils"

const text = (label: string, max: number) =>
  z.string().trim().max(max, `${label} is too long (maximum ${max} characters).`)

const imageUrl = (label: string) =>
  text(label, 2000).refine((value) => !value || isSafeImageUrl(value), {
    message: `${label} must be an uploaded image or a web address starting with / or https://`,
  })

export const postSchema = z
  .object({
    title: text("Title", 200).min(1, "Please enter a title."),
    slug: text("Web address", 120)
      .min(1, "Please enter a web address (slug).")
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "The web address may only use small letters, numbers and hyphens."),
    category: text("Category", 60),
    excerpt: text("Short summary", 400),
    content: z.string().max(100_000, "The article is too long."),
    coverImage: imageUrl("Cover image"),
    coverAlt: text("Image description", 200),
    author: text("Author", 80),
    tags: z.array(text("A tag", 40).min(1)).max(12, "Use at most 12 tags."),
    takeaways: z.array(text("A key takeaway", 300).min(1)).max(10, "Use at most 10 key takeaways."),
    faqs: z
      .array(
        z.object({
          question: text("A question", 300).min(1, "Every FAQ needs a question."),
          answer: text("An answer", 2000).min(1, "Every FAQ needs an answer."),
        })
      )
      .max(20, "Use at most 20 questions."),
    closingText: text("Closing message", 1000),
    ctaLabel: text("Button text", 60),
    ctaLink: text("Button link", 500).refine((value) => !value || isSafeLink(value), {
      message: "The button link must start with / or https://",
    }),
    seoTitle: text("SEO title", 120),
    metaDescription: text("Meta description", 320),
    focusKeyword: text("Focus keyword", 120),
    readMinutes: z.number().int().min(1).max(120, "Read time must be between 1 and 120 minutes.").nullable(),
    status: z.enum(["draft", "published"]),
    publishedAt: z.string().datetime({ offset: true, message: "The publish date is not valid." }).nullable(),
  })
  .superRefine((post, context) => {
    if (post.status === "published" && !post.content.trim()) {
      context.addIssue({ code: "custom", path: ["content"], message: "Write the article before publishing it." })
    }
  })

export const settingsSchema = z.object({
  bannerImage: imageUrl("Banner image"),
  bannerEyebrow: text("Small heading", 80),
  bannerTitle: text("Banner title", 120),
  bannerSubtitle: text("Banner description", 300),
  listHeading: text("Articles heading", 150),
  sortOrder: z.enum(["oldest", "newest"]),
})
