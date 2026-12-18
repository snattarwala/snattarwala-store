import Link from "next/link"
import { ArrowLeft, Newspaper } from "lucide-react"
import { Container } from "@/components/layout/container"

export default function ArticleNotFound() {
  return (
    <Container className="py-28 text-center">
      <Newspaper className="mx-auto h-10 w-10 text-foreground/30" />
      <h1 className="mt-5 font-heading text-3xl font-bold">Article not found</h1>
      <p className="mt-3 text-sm text-foreground/60">It may have been moved, or it is not published yet.</p>
      <Link
        href="/blog"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 text-sm font-bold text-white hover:bg-accent/90"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Blog
      </Link>
    </Container>
  )
}
