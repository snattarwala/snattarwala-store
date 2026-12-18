import Link from "next/link"
import { ChevronRight } from "lucide-react"
import type { BlogPost } from "@/lib/blog/types"
import { formatBlogDate, getReadMinutes } from "@/lib/blog/utils"
import { BlurFrame } from "./blur-frame"

const pill = "rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent"
const card =
  "group relative flex h-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card/60 shadow-sm transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-accent/40 hover:shadow-[0_20px_45px_-15px_rgba(201,162,63,0.35)]"
const cardImage = "transition-[transform,scale,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"

export function BlogCard({ post, priority }: { post: BlogPost; priority?: boolean }) {
  return (
    <article className={card}>
      <div className="relative">
        <BlurFrame
          src={post.coverImage}
          alt={post.coverAlt || post.title}
          priority={priority}
          className="aspect-[16/10]"
          imageClassName={cardImage}
        />
        {post.category && (
          <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-accent shadow-sm">
            {post.category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <time dateTime={post.publishedAt || undefined} className={`${pill} shrink-0`}>
            {formatBlogDate(post.publishedAt)}
          </time>
          {post.author && <span className={`${pill} truncate`}>{post.author}</span>}
        </div>

        <h3 className="mt-4 font-heading text-lg font-bold leading-snug break-words">
          {/* The link is stretched so the whole card can be clicked. */}
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-foreground">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-foreground/65">{post.excerpt}</p>

        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="flex items-center gap-1 text-sm font-semibold text-accent" aria-hidden="true">
            Read More
            <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
          </span>
          <span className="text-xs text-foreground/50">{getReadMinutes(post)} min read</span>
        </div>
      </div>
    </article>
  )
}

/** Smaller card used under an article. */
export function RelatedCard({ post }: { post: BlogPost }) {
  return (
    <article className={card}>
      <BlurFrame
        src={post.coverImage}
        alt={post.coverAlt || post.title}
        className="aspect-[16/10]"
        imageClassName={cardImage}
      />
      <div className="p-4">
        {post.category && (
          <span className="text-[11px] font-bold uppercase tracking-wider text-accent">{post.category}</span>
        )}
        <h3 className="mt-1 font-heading text-base font-bold leading-snug break-words">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
      </div>
    </article>
  )
}
