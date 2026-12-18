"use client"

import { Container } from "@/components/layout/container"

export default function BlogError({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return (
    <Container className="py-28 text-center">
      <h1 className="font-heading text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-sm text-foreground/60">We couldn't load this page just now.</p>
      <button
        type="button"
        onClick={() => unstable_retry()}
        className="mt-8 rounded-full bg-accent px-7 py-3 text-sm font-bold text-white hover:bg-accent/90"
      >
        Try again
      </button>
    </Container>
  )
}
