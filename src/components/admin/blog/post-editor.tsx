"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Eye, Loader2, Pencil, Plus, Send, Trash2 } from "lucide-react"
import { ArticleView } from "@/components/blog/article-view"
import { blogApi } from "@/lib/blog/client"
import type { BlogPost, BlogPostInput, BlogStatus } from "@/lib/blog/types"
import { formatBlogDateTime, getDisplayStatus, getReadMinutes, isLive, makeExcerpt, slugify } from "@/lib/blog/utils"
import { ContentEditor, type LinkOption } from "./content-editor"
import { ImageField } from "./image-field"
import { StatusBadge } from "./status-badge"
import { Card, Field, Notice, PageHeader, SetupCard, input, primaryButton, secondaryButton } from "./ui"

const DEFAULT_CATEGORIES = ["Attar Guide", "How To", "Heritage", "Seasonal Picks", "Buying Guide", "Gifting", "Top Picks", "Shopping Guide"]

type Form = Omit<BlogPostInput, "tags" | "takeaways" | "readMinutes" | "publishedAt" | "status"> & {
  tags: string
  takeaways: string
  readMinutes: string
  /** Date and time in India, as used by the date box: 2026-11-28T10:00 */
  publishDate: string
}

const EMPTY_FORM: Form = {
  title: "",
  slug: "",
  category: "",
  excerpt: "",
  content: "",
  coverImage: "",
  coverAlt: "",
  author: "SN AttarWala",
  tags: "",
  takeaways: "",
  faqs: [],
  closingText:
    "Browse our attar collection at snattarwala.in, or visit us on Mohd Ali Road, Mumbai. Not sure what to pick? Tell us who it is for and the occasion, and we will help you choose.",
  ctaLabel: "Shop Attars",
  ctaLink: "/shop?category=attars",
  seoTitle: "",
  metaDescription: "",
  focusKeyword: "",
  readMinutes: "",
  publishDate: "",
}

const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000

function toDateBox(iso: string | null) {
  return iso ? new Date(new Date(iso).getTime() + INDIA_OFFSET_MS).toISOString().slice(0, 16) : ""
}

function fromDateBox(value: string) {
  if (!value) return null
  const date = new Date(`${value}:00+05:30`)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function toForm(post: BlogPost): Form {
  const { id, createdAt, updatedAt, status, publishedAt, tags, takeaways, readMinutes, ...rest } = post
  return {
    ...rest,
    tags: tags.join(", "),
    takeaways: takeaways.join("\n"),
    readMinutes: readMinutes ? String(readMinutes) : "",
    publishDate: toDateBox(publishedAt),
  }
}

function toInput(form: Form, status: BlogStatus, originalDate: string | null): BlogPostInput {
  const { tags, takeaways, readMinutes, publishDate, ...rest } = form
  const minutes = Number.parseInt(readMinutes, 10)
  return {
    ...rest,
    slug: slugify(rest.slug || rest.title),
    tags: [...new Set(tags.split(",").map((tag) => tag.trim().replace(/^#+/, "")).filter(Boolean))],
    takeaways: takeaways.split("\n").map((line) => line.replace(/^\s*[-•*]\s+/, "").trim()).filter(Boolean),
    // Completely empty questions are dropped; half-filled ones are reported when saving.
    faqs: rest.faqs.filter((faq) => faq.question.trim() || faq.answer.trim()),
    readMinutes: Number.isFinite(minutes) ? minutes : null,
    status,
    // Keep the exact original moment when the date box was not touched.
    publishedAt: publishDate === toDateBox(originalDate) ? originalDate && new Date(originalDate).toISOString() : fromDateBox(publishDate),
  }
}

export function PostEditor({ postId }: { postId?: string }) {
  const router = useRouter()
  const [post, setPost] = useState<BlogPost | null>(null)
  const [form, setForm] = useState<Form>(EMPTY_FORM)
  const [saved, setSaved] = useState<Form>(EMPTY_FORM)
  const [others, setOthers] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [setupRequired, setSetupRequired] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploads, setUploads] = useState(0)
  const [slugEdited, setSlugEdited] = useState(!!postId)
  const [preview, setPreview] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const dirty = JSON.stringify(form) !== JSON.stringify(saved)
  const busy = saving || uploads > 0
  const onBusyChange = useCallback((value: boolean) => setUploads((count) => Math.max(0, count + (value ? 1 : -1))), [])
  const update = (changes: Partial<Form>) => setForm((current) => ({ ...current, ...changes }))

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError("")
    const list = await blogApi<BlogPost[]>("")
    if (list.setupRequired) {
      setSetupRequired(true)
      setLoading(false)
      return
    }
    setSetupRequired(false)
    if (!list.success) {
      setLoadError(list.error || "Could not load the article.")
    } else if (postId) {
      const found = list.data?.find((item) => item.id === postId)
      if (found) {
        setPost(found)
        setForm(toForm(found))
        setSaved(toForm(found))
      } else {
        setLoadError("This article no longer exists.")
      }
    }
    setOthers(list.data || [])
    setLoading(false)
  }, [postId])

  useEffect(() => {
    load()
    // Message after a new article was saved and this page opened for it.
    const done = new URLSearchParams(window.location.search).get("saved")
    if (done) setMessage({ type: "success", text: done === "published" ? "Article published." : done === "scheduled" ? "Article scheduled." : "Draft saved." })
  }, [load])

  // Warn before unsaved work is lost.
  useEffect(() => {
    if (!dirty) return
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest?.("a[href]")
      if (!anchor || anchor.getAttribute("target") === "_blank" || event.ctrlKey || event.metaKey) return
      if (!window.confirm("You have unsaved changes. Leave without saving?")) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener("beforeunload", beforeUnload)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("beforeunload", beforeUnload)
      document.removeEventListener("click", onClick, true)
    }
  }, [dirty])

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text })
    document.getElementById("blog-editor-top")?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }

  const save = async (status: BlogStatus) => {
    if (busy) return
    const data = toInput(form, status, post?.publishedAt ?? null)
    if (!data.title.trim()) return showMessage("error", "Please enter a title.")
    if (!data.slug) return showMessage("error", "Please enter a web address using English letters or numbers.")

    setSaving(true)
    setMessage(null)
    const result = await blogApi<BlogPost>(post ? `/${post.id}` : "", post ? "PATCH" : "POST", data)
    setSaving(false)

    if (!result.success || !result.data) {
      if (result.setupRequired) setSetupRequired(true)
      return showMessage("error", result.error || "The article could not be saved.")
    }

    const next = result.data
    const state = getDisplayStatus(next)
    const wasPublished = post?.status === "published"
    setPost(next)
    setForm(toForm(next))
    setSaved(toForm(next))
    setSlugEdited(true)
    if (!postId) {
      router.replace(`/admin/blogs/${next.id}?saved=${state}`)
      return
    }
    showMessage(
      "success",
      state === "scheduled"
        ? `Scheduled. Visitors will see it on ${formatBlogDateTime(next.publishedAt)} (India time).`
        : state === "published"
          ? wasPublished ? "Changes saved and live on the website." : "Article published."
          : wasPublished ? "Article unpublished. It is now a draft." : "Draft saved."
    )
  }

  const remove = async () => {
    if (!post || busy) return
    if (!window.confirm(`Delete "${post.title}" permanently? This cannot be undone.`)) return
    setSaving(true)
    const result = await blogApi(`/${post.id}`, "DELETE")
    setSaving(false)
    if (!result.success) return showMessage("error", result.error || "The article could not be deleted.")
    setSaved(form)
    router.push("/admin/blogs")
  }

  const backLink = (
    <Link href="/admin/blogs" className={secondaryButton}>
      <ArrowLeft className="h-4 w-4" /> All articles
    </Link>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 py-24 text-sm text-foreground/60">
        <Loader2 className="h-5 w-5 animate-spin text-accent" /> Loading…
      </div>
    )
  }

  if (setupRequired || loadError) {
    return (
      <div className="space-y-6">
        <PageHeader title={postId ? "Edit Article" : "New Article"} description="Write and publish a blog article.">
          {backLink}
        </PageHeader>
        {setupRequired ? <SetupCard onRetry={load} /> : <Notice type="error">{loadError}</Notice>}
      </div>
    )
  }

  const isPublished = post?.status === "published"
  const chosenDate = fromDateBox(form.publishDate)
  const isFutureDate = !!chosenDate && new Date(chosenDate).getTime() > Date.now()
  const categories = [...new Set([...DEFAULT_CATEGORIES, ...others.map((item) => item.category).filter(Boolean)])]
  const linkOptions: LinkOption[] = others
    .filter((item) => item.id !== post?.id)
    .map((item) => ({ label: item.status === "draft" ? `${item.title} (draft)` : item.title, href: `/blog/${item.slug}` }))
  const current = toInput(form, post?.status ?? "draft", post?.publishedAt ?? null)

  return (
    <div className="space-y-6" id="blog-editor-top">
      <PageHeader
        title={post ? "Edit Article" : "New Article"}
        description={dirty ? "You have unsaved changes." : post ? `Last saved ${formatBlogDateTime(post.updatedAt)}` : "Write and publish a blog article."}
      >
        {backLink}
        <button type="button" onClick={() => setPreview(!preview)} className={secondaryButton}>
          {preview ? <Pencil className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {preview ? "Edit" : "Preview"}
        </button>
        {post && isLive(post) && (
          <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <ExternalLink className="h-4 w-4" /> View
          </a>
        )}
        {isPublished ? (
          <>
            <button type="button" onClick={() => save("draft")} disabled={busy} className={secondaryButton}>Unpublish</button>
            <button type="button" onClick={() => save("published")} disabled={busy} className={primaryButton}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Update
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => save("draft")} disabled={busy} className={secondaryButton}>Save draft</button>
            <button type="button" onClick={() => save("published")} disabled={busy} className={primaryButton}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {isFutureDate ? "Schedule" : "Publish"}
            </button>
          </>
        )}
      </PageHeader>

      {message && <Notice type={message.type}>{message.text}</Notice>}

      {preview && (
        <div className="overflow-hidden rounded-lg border border-border bg-background pb-10">
          <ArticleView post={{ ...current, publishedAt: current.publishedAt || new Date().toISOString() }} preview />
        </div>
      )}

      {/* Hidden rather than removed during preview, so uploads in progress are not lost. */}
      <div className={preview ? "hidden" : "grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"}>
        <div className="min-w-0 space-y-6">
          <Card title="Article">
            <Field label="Title">
              <input
                className={`${input} text-base font-semibold`}
                value={form.title}
                maxLength={200}
                placeholder="Attar vs Perfume: What Is the Difference?"
                onChange={(e) =>
                  update({ title: e.target.value, ...(slugEdited ? {} : { slug: slugify(e.target.value) }) })
                }
              />
            </Field>
            <Field
              label="Web address (slug)"
              hint={`Page address: /blog/${slugify(form.slug || form.title) || "…"}${isPublished ? "  •  Changing it breaks links already shared." : ""}`}
            >
              <input
                className={input}
                value={form.slug}
                maxLength={120}
                placeholder="attar-vs-perfume-difference"
                onChange={(e) => {
                  setSlugEdited(true)
                  update({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })
                }}
                onBlur={() => update({ slug: slugify(form.slug) })}
              />
            </Field>
            <Field
              label="Short summary"
              hint="Shown on the blog card. Leave empty to use the start of the article."
              count={{ value: form.excerpt.length, recommended: 170 }}
            >
              <textarea
                className={input}
                rows={3}
                maxLength={400}
                value={form.excerpt}
                placeholder={makeExcerpt(form.content)}
                onChange={(e) => update({ excerpt: e.target.value })}
              />
            </Field>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-foreground/60">
                <span>Article text</span>
                <span className="font-medium normal-case text-foreground/40">{getReadMinutes(current)} min read</span>
              </div>
              <ContentEditor value={form.content} onChange={(content) => update({ content })} articles={linkOptions} onBusyChange={onBusyChange} />
            </div>
          </Card>

          <Card title="Key takeaways">
            <Field label="One point per line" hint="Shown in a highlighted box above the article. Leave empty to hide the box.">
              <textarea className={input} rows={5} value={form.takeaways} onChange={(e) => update({ takeaways: e.target.value })} />
            </Field>
          </Card>

          <Card title="Frequently asked questions">
            {form.faqs.map((faq, index) => {
              const change = (changes: Partial<typeof faq>) =>
                update({ faqs: form.faqs.map((item, i) => (i === index ? { ...item, ...changes } : item)) })
              const move = (to: number) => {
                const faqs = [...form.faqs]
                ;[faqs[index], faqs[to]] = [faqs[to], faqs[index]]
                update({ faqs })
              }
              const iconButton = "rounded-sm p-1.5 text-foreground/50 hover:bg-secondary hover:text-accent disabled:opacity-30"
              return (
                <div key={index} className="space-y-2 rounded-sm border border-border/60 bg-secondary/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-foreground/50">Question {index + 1}</span>
                    <div className="flex">
                      <button type="button" className={iconButton} disabled={index === 0} onClick={() => move(index - 1)} aria-label="Move question up">
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button type="button" className={iconButton} disabled={index === form.faqs.length - 1} onClick={() => move(index + 1)} aria-label="Move question down">
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button type="button" className={iconButton} onClick={() => update({ faqs: form.faqs.filter((_, i) => i !== index) })} aria-label="Remove question">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <input className={input} value={faq.question} maxLength={300} placeholder="Question" aria-label={`Question ${index + 1}`} onChange={(e) => change({ question: e.target.value })} />
                  <textarea className={input} rows={3} value={faq.answer} maxLength={2000} placeholder="Answer" aria-label={`Answer ${index + 1}`} onChange={(e) => change({ answer: e.target.value })} />
                </div>
              )
            })}
            <button
              type="button"
              className={secondaryButton}
              disabled={form.faqs.length >= 20}
              onClick={() => update({ faqs: [...form.faqs, { question: "", answer: "" }] })}
            >
              <Plus className="h-4 w-4" /> Add question
            </button>
          </Card>

          <Card title="Closing box">
            <Field label="Message">
              <textarea className={input} rows={3} maxLength={1000} value={form.closingText} onChange={(e) => update({ closingText: e.target.value })} />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Button text">
                <input className={input} maxLength={60} value={form.ctaLabel} onChange={(e) => update({ ctaLabel: e.target.value })} />
              </Field>
              <Field label="Button link">
                <input className={input} maxLength={500} value={form.ctaLink} onChange={(e) => update({ ctaLink: e.target.value })} />
              </Field>
            </div>
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card title="Publishing">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground/60">Status</span>
              <StatusBadge status={post ? getDisplayStatus(post) : "draft"} />
            </div>
            <Field label="Publish date & time (India)" hint="Leave empty to publish immediately. A future time schedules the article.">
              <input type="datetime-local" className={input} value={form.publishDate} onChange={(e) => update({ publishDate: e.target.value })} />
            </Field>
            {post && (
              <button type="button" onClick={remove} disabled={busy} className={`${secondaryButton} w-full !text-rose-600 hover:!border-rose-500`}>
                <Trash2 className="h-4 w-4" /> Delete article
              </button>
            )}
          </Card>

          <Card title="Cover image">
            <ImageField label="Cover image" value={form.coverImage} onChange={(coverImage) => update({ coverImage })} onBusyChange={onBusyChange} />
            <Field label="Image description" hint="Describes the picture for screen readers and search engines.">
              <input className={input} maxLength={200} value={form.coverAlt} onChange={(e) => update({ coverAlt: e.target.value })} />
            </Field>
          </Card>

          <Card title="Details">
            <Field label="Category">
              <input className={input} list="blog-categories" maxLength={60} value={form.category} onChange={(e) => update({ category: e.target.value })} placeholder="Attar Guide" />
              <datalist id="blog-categories">
                {categories.map((category) => <option key={category} value={category} />)}
              </datalist>
            </Field>
            <Field label="Author">
              <input className={input} maxLength={80} value={form.author} onChange={(e) => update({ author: e.target.value })} />
            </Field>
            <Field label="Tags" hint="Separate with commas.">
              <input className={input} value={form.tags} onChange={(e) => update({ tags: e.target.value })} placeholder="attar, perfume, basics" />
            </Field>
            <Field label="Read time (minutes)" hint="Leave empty to calculate it automatically.">
              <input type="number" min={1} max={120} className={input} value={form.readMinutes} onChange={(e) => update({ readMinutes: e.target.value })} />
            </Field>
          </Card>

          <Card title="Search engines (SEO)">
            <Field label="SEO title" count={{ value: form.seoTitle.length, recommended: 60 }}>
              <input className={input} maxLength={120} value={form.seoTitle} placeholder={form.title} onChange={(e) => update({ seoTitle: e.target.value })} />
            </Field>
            <Field label="Meta description" count={{ value: form.metaDescription.length, recommended: 160 }}>
              <textarea className={input} rows={3} maxLength={320} value={form.metaDescription} onChange={(e) => update({ metaDescription: e.target.value })} />
            </Field>
            <Field label="Focus keyword">
              <input className={input} maxLength={120} value={form.focusKeyword} onChange={(e) => update({ focusKeyword: e.target.value })} />
            </Field>
          </Card>
        </div>
      </div>
    </div>
  )
}
