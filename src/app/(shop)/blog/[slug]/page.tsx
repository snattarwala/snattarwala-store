import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArticleView } from "@/components/blog/article-view"
import { RelatedCard } from "@/components/blog/blog-card"
import { Container } from "@/components/layout/container"
import { StaggerGroup } from "@/components/motion/reveal"
import { getPublishedPosts } from "@/lib/blog/server"
import { getBaseSiteUrl } from "@/lib/google-shopping-service"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ slug: string }> }

async function findArticle(params: Props["params"]) {
  const { slug } = await params
  const { posts, failed } = await getPublishedPosts()
  const index = posts.findIndex((post) => post.slug === slug)
  return { posts, failed, index, post: posts[index] }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await findArticle(params)
  if (!post) return { title: "Article not found | SN AttarWala", robots: { index: false } }

  const title = post.seoTitle || `${post.title} | SN AttarWala`
  const description = post.metaDescription || post.excerpt
  const images = post.coverImage ? [{ url: post.coverImage, alt: post.coverAlt || post.title }] : undefined

  return {
    title,
    description,
    keywords: [post.focusKeyword, ...post.tags].filter(Boolean),
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/blog/${post.slug}`,
      siteName: "SN AttarWala",
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt || undefined,
      authors: post.author ? [post.author] : undefined,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

export default async function BlogArticlePage({ params }: Props) {
  const { posts, failed, index, post } = await findArticle(params)
  // Do not report "not found" when the database simply could not be reached.
  if (failed) throw new Error("The article could not be loaded.")
  if (!post) notFound()

  // The three articles that follow this one, starting again from the top if needed.
  const related = [...posts.slice(index + 1), ...posts.slice(0, index)].slice(0, 3)

  const siteUrl = getBaseSiteUrl()
  const absolute = (path: string) => new URL(path, siteUrl).toString()
  const structuredData: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.metaDescription || post.excerpt,
      image: post.coverImage ? absolute(post.coverImage) : undefined,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: { "@type": "Organization", name: post.author || "SN AttarWala" },
      publisher: { "@type": "Organization", name: "SN AttarWala", logo: absolute("/logo.png") },
      mainEntityOfPage: absolute(`/blog/${post.slug}`),
    },
  ]
  if (post.faqs.length > 0) {
    structuredData.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    })
  }

  return (
    <div className="bg-background pb-24 md:pb-20">
      <script
        type="application/ld+json"
        // "<" is escaped so article text can never close this tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <ArticleView post={post} />

      {related.length > 0 && (
        <section className="mt-16 border-t border-border/50 pt-12">
          <Container className="max-w-5xl">
            <h2 className="text-center font-heading text-2xl font-bold md:text-3xl">You may also like</h2>
            <StaggerGroup stagger={0.1} className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <RelatedCard key={item.id} post={item} />
              ))}
            </StaggerGroup>
          </Container>
        </section>
      )}
    </div>
  )
}
