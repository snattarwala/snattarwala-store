import type { Metadata } from "next"
import { Newspaper } from "lucide-react"
import { BlogBanner } from "@/components/blog/blog-banner"
import { BlogList } from "@/components/blog/blog-list"
import { Container } from "@/components/layout/container"
import { getBlogSettings, getPublishedPosts } from "@/lib/blog/server"
import { getReadMinutes } from "@/lib/blog/utils"

// Always show the latest articles, including ones whose publish time has just arrived.
export const dynamic = "force-dynamic"

const PAGE_SIZE = 12

export const metadata: Metadata = {
  title: "Blog | SN AttarWala",
  description:
    "Attar guides, application tips, heritage stories and buying advice from SN AttarWala, Mohd Ali Road, Mumbai.",
  alternates: { canonical: "/blog" },
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; category?: string | string[] }>
}) {
  const [{ page, category }, settings, { posts, failed }] = await Promise.all([
    searchParams,
    getBlogSettings(),
    getPublishedPosts(),
  ])

  const requestedPage = Math.max(1, Math.floor(Number(page)) || 1)
  const requestedCategory = typeof category === "string" ? category : null

  // Same posts as before, trimmed to what a card shows (the client filter
  // does not need each article's full text).
  const cards = posts.map((post) => ({
    ...post,
    readMinutes: getReadMinutes(post),
    content: "",
    takeaways: [],
    faqs: [],
  }))

  // The page needs one main heading even when the banner has no title.
  const ListHeading = settings.bannerTitle ? "h2" : "h1"

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-20">
      <BlogBanner settings={settings} />

      <Container className="pt-10 md:pt-14">
        {settings.listHeading && (
          <ListHeading className="font-heading text-2xl font-bold break-words md:text-4xl">
            {settings.listHeading}
          </ListHeading>
        )}

        {posts.length === 0 ? (
          <div className="py-20 text-center">
            <Newspaper className="mx-auto h-10 w-10 text-foreground/30" />
            <p className="mt-4 text-foreground/70">
              {failed
                ? "We couldn't load the articles just now. Please refresh the page in a moment."
                : "New articles are coming soon."}
            </p>
          </div>
        ) : (
          <BlogList
            key={`${requestedPage}-${requestedCategory ?? ""}`}
            posts={cards}
            pageSize={PAGE_SIZE}
            initialPage={requestedPage}
            initialCategory={requestedCategory}
          />
        )}
      </Container>
    </div>
  )
}
