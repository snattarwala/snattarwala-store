import { isSafeImageUrl, isSafeLink } from "./utils"

/**
 * A small Markdown reader for article text: headings, paragraphs, lists, quotes,
 * images, dividers, bold, italic and links. It produces plain data (never HTML),
 * so nothing typed into an article can run as code on the website.
 */

export type Inline =
  | { type: "text"; value: string }
  | { type: "bold"; children: Inline[] }
  | { type: "italic"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] }

export type Block =
  | { type: "heading"; level: 2 | 3; children: Inline[] }
  | { type: "paragraph" | "quote"; children: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "image"; src: string; alt: string }
  | { type: "divider" }

// Link addresses may contain one level of brackets, as in Wikipedia addresses.
const INLINE_PATTERN =
  /\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\*\*(?=\S)([\s\S]*?\S)\*\*|\*(?=[^\s*])([^*]*?[^\s*])\*|(?<![\w])_(?=[^\s_])([^_]*?[^\s_])_(?![\w])/

export function parseInline(text: string): Inline[] {
  const nodes: Inline[] = []
  let rest = text

  while (rest) {
    const match = INLINE_PATTERN.exec(rest)
    if (!match) break
    if (match.index > 0) nodes.push({ type: "text", value: rest.slice(0, match.index) })

    const [whole, label, href, bold, starItalic, underscoreItalic] = match
    if (label !== undefined) {
      if (isSafeLink(href)) nodes.push({ type: "link", href, children: parseInline(label) })
      else nodes.push(...parseInline(label))
    } else if (bold !== undefined) {
      nodes.push({ type: "bold", children: parseInline(bold) })
    } else {
      nodes.push({ type: "italic", children: parseInline(starItalic ?? underscoreItalic) })
    }
    rest = rest.slice(match.index + whole.length)
  }

  if (rest) nodes.push({ type: "text", value: rest })
  return nodes
}

export function parseMarkdown(markdown: string): Block[] {
  const blocks: Block[] = []
  let paragraph: string[] = []
  let quote: string[] = []
  let list: { ordered: boolean; items: string[] } | null = null

  const flush = () => {
    if (paragraph.length) blocks.push({ type: "paragraph", children: parseInline(paragraph.join(" ")) })
    if (quote.length) blocks.push({ type: "quote", children: parseInline(quote.join(" ")) })
    if (list) blocks.push({ type: "list", ordered: list.ordered, items: list.items.map(parseInline) })
    paragraph = []
    quote = []
    list = null
  }

  for (const rawLine of markdown.replace(/\r\n?/g, "\n").split("\n")) {
    const line = rawLine.trim()
    let match: RegExpMatchArray | null

    if (!line) {
      flush()
    } else if ((match = line.match(/^(#{1,6})\s+(.+)$/))) {
      flush()
      // The article title is the only level 1 heading on the page.
      blocks.push({ type: "heading", level: match[1].length >= 3 ? 3 : 2, children: parseInline(match[2]) })
    } else if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flush()
      blocks.push({ type: "divider" })
    } else if ((match = line.match(/^!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)$/))) {
      flush()
      if (isSafeImageUrl(match[2])) blocks.push({ type: "image", alt: match[1], src: match[2] })
    } else if ((match = line.match(/^>\s?(.*)$/))) {
      if (!quote.length) flush()
      if (match[1]) quote.push(match[1])
    } else if (
      (match = line.match(/^(?:[-*]\s+|[•·▪]\s*)(.+)$/)) ||
      ((match = line.match(/^\d{1,3}[.)]\s+(.+)$/)) && (!paragraph.length || line.startsWith("1")))
    ) {
      const ordered = /^\d/.test(line)
      if (!list || list.ordered !== ordered) {
        flush()
        list = { ordered, items: [] }
      }
      list.items.push(match[1])
    } else if (list) {
      // A wrapped line belongs to the list item above it.
      list.items[list.items.length - 1] += ` ${line}`
    } else if (quote.length) {
      quote.push(line)
    } else {
      paragraph.push(line)
    }
  }

  flush()
  return blocks
}
