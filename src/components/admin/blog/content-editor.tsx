"use client"

import { useRef, useState } from "react"
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
} from "lucide-react"
import { uploadBlogImage } from "@/lib/blog/client"
import { isSafeLink } from "@/lib/blog/utils"
import { input, primaryButton, secondaryButton } from "./ui"

export interface LinkOption {
  label: string
  href: string
}

const SITE_PAGES: LinkOption[] = [
  { label: "Shop (all products)", href: "/shop" },
  { label: "Shop: Attars", href: "/shop?category=attars" },
  { label: "Shop: Perfumes", href: "/shop?category=perfumes" },
  { label: "Collections", href: "/collections" },
  { label: "Wholesale", href: "/wholesale" },
  { label: "Contact us", href: "/contact" },
  { label: "Blog", href: "/blog" },
]

const TOOLS = [
  { label: "Heading", icon: Heading2 },
  { label: "Small heading", icon: Heading3 },
  { label: "Bold", icon: Bold },
  { label: "Italic", icon: Italic },
  { label: "Bullet list", icon: List },
  { label: "Numbered list", icon: ListOrdered },
  { label: "Quote", icon: Quote },
  { label: "Link", icon: Link2 },
  { label: "Add image", icon: ImagePlus },
  { label: "Divider", icon: Minus },
] as const

type ToolName = (typeof TOOLS)[number]["label"]

/** The article text box with simple formatting buttons. */
export function ContentEditor({
  value,
  onChange,
  articles,
  onBusyChange,
}: {
  value: string
  onChange: (value: string) => void
  articles: LinkOption[]
  onBusyChange?: (busy: boolean) => void
}) {
  const textRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [link, setLink] = useState<{ text: string; href: string; start: number; end: number } | null>(null)

  const selection = () => {
    const box = textRef.current
    return { start: box?.selectionStart ?? value.length, end: box?.selectionEnd ?? value.length }
  }

  const replace = (start: number, end: number, insert: string, selectFrom = insert.length, selectTo = selectFrom) => {
    // Read from the box itself: it holds the newest text, also after a slow upload.
    const current = textRef.current?.value ?? value
    onChange(current.slice(0, start) + insert + current.slice(end))
    requestAnimationFrame(() => {
      textRef.current?.focus({ preventScroll: true })
      textRef.current?.setSelectionRange(start + selectFrom, start + selectTo)
    })
  }

  /** Bold and italic: put marks around the selected words. */
  const wrap = (mark: string, placeholder: string) => {
    const { start, end } = selection()
    const picked = value.slice(start, end).trim() || placeholder
    replace(start, end, `${mark}${picked}${mark}`, mark.length, mark.length + picked.length)
  }

  /** Headings, lists and quotes: put a mark in front of each selected line. */
  const prefixLines = (prefix: (index: number) => string, placeholder: string) => {
    const { start, end } = selection()
    const from = value.lastIndexOf("\n", start - 1) + 1
    const nextBreak = value.indexOf("\n", end)
    const to = nextBreak === -1 ? value.length : nextBreak
    const lines = (value.slice(from, to) || placeholder)
      .split("\n")
      .map((line, index) => prefix(index) + line.replace(/^\s*(#{1,6}\s+|>\s?|[-*•]\s+|\d+[.)]\s+)/, ""))
      .join("\n")
    const before = from > 0 && !value.slice(0, from).endsWith("\n\n") ? "\n" : ""
    replace(from, to, before + lines)
  }

  /** Pictures and dividers sit on their own line. */
  const insertBlock = (block: string, start: number, end: number) => {
    const current = textRef.current?.value ?? value
    const before = current.slice(0, start)
    const lead = !before || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n"
    replace(start, end, `${lead}${block}\n\n`)
  }

  const addImage = async (file: File | undefined) => {
    if (!file) return
    setError("")
    setUploading(true)
    onBusyChange?.(true)
    try {
      const url = await uploadBlogImage(file)
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_[\]()]+/g, " ").trim()
      const { end } = selection()
      insertBlock(`![${alt}](${url})`, end, end)
    } catch (err) {
      setError(err instanceof Error ? err.message : "The image could not be uploaded.")
    } finally {
      setUploading(false)
      onBusyChange?.(false)
    }
  }

  const openLink = () => {
    const { start, end } = selection()
    setError("")
    setLink({ text: value.slice(start, end), href: "", start, end })
  }

  const insertLink = () => {
    if (!link) return
    const href = link.href.trim()
    if (!isSafeLink(href)) {
      setError("Enter a link starting with / or https://")
      return
    }
    const text = link.text.replace(/[[\]\n]/g, " ").trim() || href
    replace(link.start, link.end, `[${text}](${href.replace(/\(/g, "%28").replace(/\)/g, "%29")})`)
    setLink(null)
    setError("")
  }

  const runTool = (tool: ToolName) => {
    switch (tool) {
      case "Heading":
        return prefixLines(() => "## ", "Heading")
      case "Small heading":
        return prefixLines(() => "### ", "Small heading")
      case "Bold":
        return wrap("**", "bold text")
      case "Italic":
        return wrap("*", "italic text")
      case "Bullet list":
        return prefixLines(() => "- ", "List item")
      case "Numbered list":
        return prefixLines((index) => `${index + 1}. `, "List item")
      case "Quote":
        return prefixLines(() => "> ", "Quote")
      case "Link":
        return openLink()
      case "Add image":
        return fileRef.current?.click()
      case "Divider": {
        const { end } = selection()
        return insertBlock("---", end, end)
      }
    }
  }

  return (
    <div className="space-y-2">
      <div className="rounded-sm border border-border bg-background focus-within:border-accent">
        <div className="flex flex-wrap items-center gap-1 border-b border-border p-1.5" role="toolbar" aria-label="Formatting">
          {TOOLS.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              onClick={() => runTool(label)}
              disabled={uploading && label === "Add image"}
              className="rounded-sm p-2 text-foreground/60 transition-colors hover:bg-secondary hover:text-accent disabled:opacity-40"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
          {uploading && (
            <span className="ml-auto flex items-center gap-2 pr-2 text-xs text-foreground/60">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" /> Uploading image…
            </span>
          )}
        </div>

        {link && (
          <div
            className="grid gap-2 border-b border-border bg-secondary/30 p-3 md:grid-cols-2"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                insertLink()
              }
              if (event.key === "Escape") setLink(null)
            }}
          >
            <input
              className={input}
              value={link.text}
              onChange={(e) => setLink({ ...link, text: e.target.value })}
              placeholder="Words to show"
              aria-label="Link words"
              autoFocus
            />
            <input
              className={input}
              value={link.href}
              onChange={(e) => setLink({ ...link, href: e.target.value })}
              placeholder="https://… or /shop"
              aria-label="Link address"
            />
            <select
              className={`${input} min-w-0`}
              value=""
              onChange={(e) => setLink({ ...link, href: e.target.value })}
              aria-label="Choose a page on your website"
            >
              <option value="">Choose a page on your website…</option>
              <optgroup label="Pages">
                {SITE_PAGES.map((page) => <option key={page.href} value={page.href}>{page.label}</option>)}
              </optgroup>
              {articles.length > 0 && (
                <optgroup label="Blog articles">
                  {articles.map((page) => <option key={page.href} value={page.href}>{page.label}</option>)}
                </optgroup>
              )}
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setLink(null)} className={secondaryButton}>Cancel</button>
              <button type="button" onClick={insertLink} className={primaryButton}>Add link</button>
            </div>
          </div>
        )}

        <textarea
          ref={textRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={22}
          aria-label="Article text"
          placeholder="Write your article here. Leave an empty line between paragraphs."
          data-lenis-prevent
          className="block w-full resize-y bg-transparent px-4 py-3 text-sm leading-7 outline-none"
        />
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(event) => {
          addImage(event.target.files?.[0])
          event.target.value = ""
        }}
      />
      {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
      <p className="text-xs leading-relaxed text-foreground/45">
        Leave an empty line between paragraphs. <code>## </code> starts a heading, <code>- </code> a bullet point and{" "}
        <code>&gt; </code> a large quote. Use the Preview button to see the finished page.
      </p>
    </div>
  )
}
