import type { ReactNode } from "react"
import Link from "next/link"
import { parseMarkdown, type Block, type Inline } from "@/lib/blog/markdown"
import { slugify } from "@/lib/blog/utils"
import { Reveal } from "@/components/motion/reveal"

const linkStyle = "font-medium text-accent underline underline-offset-4 hover:text-foreground"

function renderInline(nodes: Inline[]): ReactNode[] {
  return nodes.map((node, index) => {
    if (node.type === "text") return node.value
    if (node.type === "bold") return <strong key={index} className="font-semibold text-foreground">{renderInline(node.children)}</strong>
    if (node.type === "italic") return <em key={index}>{renderInline(node.children)}</em>
    if (node.href.startsWith("/") || node.href.startsWith("#")) {
      return <Link key={index} href={node.href} className={linkStyle}>{renderInline(node.children)}</Link>
    }
    return (
      <a key={index} href={node.href} target="_blank" rel="noopener noreferrer" className={linkStyle}>
        {renderInline(node.children)}
      </a>
    )
  })
}

function plainText(nodes: Inline[]): string {
  return nodes.map((node) => (node.type === "text" ? node.value : plainText(node.children))).join("")
}

/** Stable, unique ids for every `##` heading, in order. */
function headingIds(blocks: Block[]): Map<number, string> {
  const ids = new Map<number, string>()
  const used = new Set<string>()
  blocks.forEach((block, index) => {
    if (block.type !== "heading" || block.level !== 2) return
    const base = slugify(plainText(block.children)) || "section"
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    ids.set(index, id)
  })
  return ids
}

/** The article's `##` headings, for the "On this page" list. */
export function getTableOfContents(markdown: string) {
  const blocks = parseMarkdown(markdown)
  const ids = headingIds(blocks)
  return [...ids.entries()].map(([index, id]) => {
    const block = blocks[index] as Extract<Block, { type: "heading" }>
    return { id, text: plainText(block.children) }
  })
}

function startsWithQuoteMark(nodes: Inline[]) {
  const first = nodes[0]
  return first?.type === "text" && /^["“‘']/.test(first.value)
}

const dropCap =
  "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-heading first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.85] first-letter:text-accent"

function renderBlock(block: Block, index: number, isLead: boolean, id?: string) {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <Reveal key={index} distance={20} duration={0.8}>
          <h2 id={id} className="scroll-mt-28 pt-5 font-heading text-2xl font-bold text-foreground md:text-3xl">
            {renderInline(block.children)}
          </h2>
        </Reveal>
      ) : (
        <h3 key={index} className="pt-2 font-heading text-xl font-bold text-foreground">
          {renderInline(block.children)}
        </h3>
      )
    case "paragraph":
      return <p key={index} className={isLead ? `${dropCap} drop-cap-pop` : undefined}>{renderInline(block.children)}</p>
    case "quote": {
      const addMarks = !startsWithQuoteMark(block.children)
      return (
        <Reveal key={index} direction="right" distance={16} duration={0.8}>
        <blockquote
          className="clear-left my-8 border-l-[3px] border-accent py-1 pl-5 font-heading text-xl italic leading-relaxed text-foreground md:text-2xl"
        >
          {addMarks && "“"}
          {renderInline(block.children)}
          {addMarks && "”"}
        </blockquote>
        </Reveal>
      )
    }
    case "list": {
      const List = block.ordered ? "ol" : "ul"
      return (
        <List key={index} className={`space-y-2 ${block.ordered ? "list-decimal pl-6 marker:text-accent" : "list-none pl-1"}`}>
          {block.items.map((item, itemIndex) => (
            <Reveal
              key={itemIndex}
              as="li"
              distance={12}
              duration={0.6}
              delay={Math.min(itemIndex, 6) * 0.05}
              className={block.ordered ? "pl-1" : "relative pl-6 before:absolute before:left-0 before:top-0 before:text-sm before:leading-8 before:text-accent before:content-['✦']"}
            >
              {renderInline(item)}
            </Reveal>
          ))}
        </List>
      )
    }
    case "image":
      return (
        <img
          key={index}
          src={block.src}
          alt={block.alt}
          loading="lazy"
          className="mx-auto h-auto max-w-full rounded-xl border border-border/60"
        />
      )
    case "divider":
      return <hr key={index} className="mx-auto my-8 w-24 border-t-2 border-accent/60" />
  }
}

export function MarkdownContent({ markdown }: { markdown: string }) {
  const blocks = parseMarkdown(markdown)
  const ids = headingIds(blocks)
  // A large first letter, when the article opens with a normal sentence.
  const first = blocks[0]
  const hasDropCap =
    first?.type === "paragraph" && first.children[0]?.type === "text" && /^[A-Za-z]/.test(first.children[0].value)

  return (
    <div className="space-y-5 break-words text-base leading-8 text-foreground/75">
      {blocks.map((block, index) => renderBlock(block, index, index === 0 && hasDropCap, ids.get(index)))}
    </div>
  )
}
