import Link from "next/link"
import { ArrowLeft, Calendar, ChevronRight, CircleCheck, Clock } from "lucide-react"
import type { BlogPostInput } from "@/lib/blog/types"
import { formatBlogDate, getInitials, getReadMinutes } from "@/lib/blog/utils"
import { BlurFrame } from "./blur-frame"
import { MarkdownContent, getTableOfContents } from "./markdown-content"
import { ShareButtons } from "./share-buttons"
import { TableOfContents } from "./table-of-contents"
import { Reveal } from "@/components/motion/reveal"
import type { CSSProperties } from "react"

const column = "mx-auto w-full max-w-3xl px-4 md:px-6"

/** Entrance delay for the CSS-only header animations (no JavaScript needed). */
const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties

/** Title words rise out of a mask one after another. */
function RisingTitle({ text }: { text: string }) {
  return (
    <span aria-hidden="true">
      {text.split(/\s+/).filter(Boolean).map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <span className="art-word inline-block" style={delay(0.25 + i * 0.06)}>
            {word}&nbsp;
          </span>
        </span>
      ))}
    </span>
  )
}

/** A full article. Used by the public page and by the preview in the admin panel. */
export function ArticleView({ post, preview = false }: { post: BlogPostInput; preview?: boolean }) {
  const faqs = post.faqs.filter((faq) => faq.question.trim() && faq.answer.trim())
  const takeaways = post.takeaways.filter((item) => item.trim())
  const date = formatBlogDate(post.publishedAt)
  const toc = preview ? [] : getTableOfContents(post.content)
  const title = post.title || "Untitled article"
  const titleWords = title.split(/\s+/).filter(Boolean).length

  return (
    <article>
      <header className="border-b border-border/50 bg-gradient-to-b from-accent/5 to-secondary/20 pb-24 pt-8 text-center md:pt-12">
        <div className={column}>
          {!preview && (
            <Link
              href="/blog"
              className="art-rise group inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-foreground"
              style={delay(0)}
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Back to Blog
            </Link>
          )}
          {post.category && (
            <p className="art-track mt-6 text-xs font-bold uppercase tracking-[0.3em] text-accent" style={delay(0.1)}>{post.category}</p>
          )}
          <h1 aria-label={title} className="mt-4 font-heading text-3xl font-bold leading-tight break-words md:text-5xl md:leading-tight">
            <RisingTitle text={title} />
          </h1>
          <div
            className="art-rise mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-foreground/60"
            style={delay(0.45 + Math.min(titleWords, 14) * 0.06)}
          >
            {post.author && (
              <span className="flex items-center gap-2 font-medium text-foreground">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-white"
                >
                  {getInitials(post.author)}
                </span>
                {post.author}
              </span>
            )}
            {date && (
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <time dateTime={post.publishedAt || undefined}>{date}</time>
              </span>
            )}
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {getReadMinutes(post)} min read
            </span>
          </div>
        </div>
      </header>

      <div className={`${column} relative`}>
        {/* Wide screens: share rail in the left margin, contents list in the right */}
        {!preview && (
          <div className="absolute inset-y-0 right-full mr-6 hidden xl:block">
            <div className="sticky top-32">
              <ShareButtons title={post.title} layout="rail" />
            </div>
          </div>
        )}
        {toc.length > 1 && (
          <div className="absolute inset-y-0 left-full ml-8 hidden w-52 xl:block">
            <div className="sticky top-32">
              <TableOfContents items={toc} />
            </div>
          </div>
        )}

        {/* Cover picture, overlapping the heading area: opens from the centre, then drifts */}
        <div className="art-cover -mt-16" style={delay(0.35)}>
          <BlurFrame
            src={post.coverImage}
            alt={post.coverAlt || post.title}
            priority
            className="aspect-[16/10] rounded-xl border border-border/60 shadow-xl"
            imageClassName="cover-drift"
          />
        </div>

        {takeaways.length > 0 && (
          <Reveal>
          <section aria-label="Key takeaways" className="mt-10 rounded-xl border border-border bg-secondary/40 p-5 md:p-6">
            <h2 className="font-heading text-lg font-bold">Key takeaways</h2>
            <ul className="mt-4 space-y-3">
              {takeaways.map((item, index) => (
                <li key={index} className="flex items-start gap-3 text-sm leading-relaxed text-foreground/75">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          </section>
          </Reveal>
        )}

        <div className="mt-10">
          <MarkdownContent markdown={post.content} />
        </div>

        {faqs.length > 0 && (
          <section className="mt-14">
            <h2 className="font-heading text-2xl font-bold md:text-3xl">Frequently asked questions</h2>
            <div className="mt-6 space-y-3">
              {faqs.map((faq, index) => (
                <details key={index} className="group rounded-lg border border-border bg-card/40 open:border-accent/40">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium break-words [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0">{faq.question}</span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-open:rotate-90" />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-7 text-foreground/70 break-words animate-in fade-in slide-in-from-top-1 duration-300">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-secondary/60 px-3 py-1 text-xs text-foreground/60">
                #{tag}
              </li>
            ))}
          </ul>
          {!preview && <ShareButtons title={post.title} />}
        </div>

        {(post.closingText || (post.ctaLabel && post.ctaLink)) && (
          <aside className="mt-10 rounded-xl border border-accent/30 bg-accent/10 p-6 text-center md:p-8">
            {post.closingText && (
              <p className="mx-auto max-w-xl text-sm leading-7 text-foreground/75 break-words">{post.closingText}</p>
            )}
            {post.ctaLabel && post.ctaLink && (
              <Link
                href={post.ctaLink}
                className="group mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-accent/90 hover:shadow-md"
              >
                {post.ctaLabel}
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </aside>
        )}
      </div>
    </article>
  )
}
