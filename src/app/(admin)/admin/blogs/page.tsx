"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ExternalLink, EyeOff, Newspaper, Pencil, Plus, RefreshCw, Search, Send, Settings2, Trash2 } from "lucide-react"
import { StatusBadge } from "@/components/admin/blog/status-badge"
import { Notice, PageHeader, SetupCard, input, primaryButton, secondaryButton } from "@/components/admin/blog/ui"
import { blogApi } from "@/lib/blog/client"
import type { BlogPost } from "@/lib/blog/types"
import { formatBlogDateTime, getDisplayStatus, getReadMinutes, isLive } from "@/lib/blog/utils"

const FILTERS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "scheduled", label: "Scheduled" },
  { value: "draft", label: "Drafts" },
] as const

type Filter = (typeof FILTERS)[number]["value"]

// Drafts first (latest edit on top), then articles from newest to oldest publish date.
function adminOrder(a: BlogPost, b: BlogPost) {
  if (a.status !== b.status) return a.status === "draft" ? -1 : 1
  const key = (post: BlogPost) => new Date((post.status === "draft" ? post.updatedAt : post.publishedAt) || 0).getTime()
  return key(b) - key(a)
}

const iconButton =
  "flex h-9 w-9 items-center justify-center rounded-sm border border-border text-foreground/60 transition-colors hover:border-accent hover:text-accent disabled:opacity-40"

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [setupRequired, setSetupRequired] = useState(false)
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const [busyId, setBusyId] = useState("")
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const result = await blogApi<BlogPost[]>("")
    setSetupRequired(!!result.setupRequired)
    if (result.success) {
      setPosts((result.data || []).sort(adminOrder))
      setMessage((current) => (current?.type === "error" ? null : current))
    } else if (!result.setupRequired) {
      setMessage({ type: "error", text: result.error || "Could not load the articles." })
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const setStatus = async (post: BlogPost, status: BlogPost["status"]) => {
    if (status === "draft" && !window.confirm(`Unpublish "${post.title}"? Visitors will no longer see it.`)) return
    setBusyId(post.id)
    setMessage(null)
    const result = await blogApi<BlogPost>(`/${post.id}`, "PATCH", { status })
    setBusyId("")
    if (!result.success || !result.data) {
      return setMessage({ type: "error", text: result.error || "The article could not be changed." })
    }
    const next = result.data
    setPosts((list) => list.map((item) => (item.id === next.id ? next : item)).sort(adminOrder))
    const state = getDisplayStatus(next)
    setMessage({
      type: "success",
      text:
        state === "draft"
          ? `"${next.title}" is now a draft.`
          : state === "scheduled"
            ? `"${next.title}" will appear on ${formatBlogDateTime(next.publishedAt)} (India time).`
            : `"${next.title}" is published.`,
    })
  }

  const remove = async (post: BlogPost) => {
    if (!window.confirm(`Delete "${post.title}" permanently? This cannot be undone.`)) return
    setBusyId(post.id)
    setMessage(null)
    const result = await blogApi(`/${post.id}`, "DELETE")
    setBusyId("")
    if (!result.success) return setMessage({ type: "error", text: result.error || "The article could not be deleted." })
    setPosts((list) => list.filter((item) => item.id !== post.id))
    setMessage({ type: "success", text: `"${post.title}" was deleted.` })
  }

  const count = (value: Filter) =>
    value === "all" ? posts.length : posts.filter((post) => getDisplayStatus(post) === value).length
  const search = query.trim().toLowerCase()
  const visible = posts.filter(
    (post) =>
      (filter === "all" || getDisplayStatus(post) === filter) &&
      (!search || `${post.title} ${post.category} ${post.slug} ${post.tags.join(" ")}`.toLowerCase().includes(search))
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Blog Posts" description="Create, edit, publish and delete the articles shown on your blog page.">
        <button type="button" onClick={load} className={iconButton} title="Refresh" aria-label="Refresh">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
        <a href="/blog" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
          <ExternalLink className="h-4 w-4" /> View blog
        </a>
        <Link href="/admin/blogs/settings" className={secondaryButton}>
          <Settings2 className="h-4 w-4" /> Page settings
        </Link>
        <Link href="/admin/blogs/new" className={primaryButton}>
          <Plus className="h-4 w-4" /> New article
        </Link>
      </PageHeader>

      {message && <Notice type={message.type}>{message.text}</Notice>}

      {setupRequired ? (
        <SetupCard onRetry={load} />
      ) : (
        <>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {FILTERS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  aria-pressed={filter === value}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    filter === value ? "border-accent bg-accent/15 text-foreground" : "border-border text-foreground/60 hover:border-accent"
                  }`}
                >
                  {label} <span className="text-foreground/45">{count(value)}</span>
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
              <input
                className={`${input} pl-9`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles"
                aria-label="Search articles"
              />
            </div>
          </div>

          {loading && posts.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-secondary/60" />)}
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-lg border border-border/60 bg-card p-16 text-center">
              <Newspaper className="mx-auto h-10 w-10 text-foreground/30" />
              <p className="mt-3 text-sm text-foreground/55">
                {posts.length === 0 ? "No articles yet. Create your first one." : "No articles match your search."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/60 overflow-hidden rounded-lg border border-border/60 bg-card">
              {visible.map((post) => (
                <li key={post.id} className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <img
                      src={post.coverImage || "/logo.png"}
                      alt=""
                      loading="lazy"
                      className="h-16 w-24 shrink-0 rounded-sm border border-border/60 bg-secondary/50 object-cover"
                    />
                    <div className="min-w-0">
                      <Link href={`/admin/blogs/${post.id}`} className="line-clamp-2 text-sm font-semibold break-words hover:text-accent">
                        {post.title}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground/50">
                        <StatusBadge status={getDisplayStatus(post)} />
                        {post.category && <span>{post.category}</span>}
                        <span>
                          {post.publishedAt ? formatBlogDateTime(post.publishedAt) : `Edited ${formatBlogDateTime(post.updatedAt)}`}
                        </span>
                        <span>{getReadMinutes(post)} min read</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center justify-end gap-2">
                    <Link href={`/admin/blogs/${post.id}`} className={iconButton} title="Edit" aria-label={`Edit ${post.title}`}>
                      <Pencil className="h-4 w-4" />
                    </Link>
                    {isLive(post) && (
                      <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className={iconButton} title="View on website" aria-label={`View ${post.title}`}>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    {post.status === "published" ? (
                      <button type="button" className={iconButton} disabled={busyId === post.id} onClick={() => setStatus(post, "draft")} title="Unpublish" aria-label={`Unpublish ${post.title}`}>
                        <EyeOff className="h-4 w-4" />
                      </button>
                    ) : (
                      <button type="button" className={iconButton} disabled={busyId === post.id} onClick={() => setStatus(post, "published")} title="Publish" aria-label={`Publish ${post.title}`}>
                        <Send className="h-4 w-4" />
                      </button>
                    )}
                    <button type="button" className={`${iconButton} hover:!border-rose-500 hover:!text-rose-600`} disabled={busyId === post.id} onClick={() => remove(post)} title="Delete" aria-label={`Delete ${post.title}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
