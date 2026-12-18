import { cache } from "react"
import { createClient } from "@supabase/supabase-js"
import defaultSettings from "./default-settings.json"
import seedPosts from "./seed-posts.json"
import { isMissingSetup, rowToPost, rowToSettings } from "./mapping"
import { isLive, sortPosts } from "./utils"
import type { BlogPost, BlogPostInput, BlogSettings } from "./types"

/**
 * Public (visitor) reads of the blog.
 *
 * Until the database is set up, the bundled starter articles are shown, so the
 * blog works straight after download. Once the tables exist, only the database is used.
 */

const DEFAULT_SETTINGS = defaultSettings as BlogSettings

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key || url.includes("placeholder") || url.includes("your-project")) return null
  // A visitor's client: no login cookies, so drafts can never appear on public pages.
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

function starterPosts(): BlogPost[] {
  return (seedPosts as BlogPostInput[])
    .filter((post) => isLive(post))
    .map((post) => ({
      ...post,
      id: post.slug,
      createdAt: post.publishedAt as string,
      updatedAt: post.publishedAt as string,
    }))
}

export const getBlogSettings = cache(async (): Promise<BlogSettings> => {
  const supabase = getClient()
  if (!supabase) return DEFAULT_SETTINGS

  try {
    const { data, error } = await supabase.from("sn_blog_settings").select("*").eq("id", 1).maybeSingle()
    if (error) {
      if (!isMissingSetup(error)) console.warn("Could not load blog settings:", error.message)
      return DEFAULT_SETTINGS
    }
    return rowToSettings(data, DEFAULT_SETTINGS)
  } catch (error) {
    console.warn("Could not load blog settings:", error)
    return DEFAULT_SETTINGS
  }
})

/** All articles visitors can see, in the order chosen in the admin panel. */
export const getPublishedPosts = cache(async (): Promise<{ posts: BlogPost[]; failed: boolean }> => {
  const { sortOrder } = await getBlogSettings()
  const supabase = getClient()
  if (!supabase) return { posts: sortPosts(starterPosts(), sortOrder), failed: false }

  try {
    const { data, error } = await supabase
      .from("sn_blog_posts")
      .select("*")
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())

    if (error) {
      if (isMissingSetup(error)) return { posts: sortPosts(starterPosts(), sortOrder), failed: false }
      console.warn("Could not load blog articles:", error.message)
      return { posts: [], failed: true }
    }
    return { posts: sortPosts((data || []).map(rowToPost), sortOrder), failed: false }
  } catch (error) {
    console.warn("Could not load blog articles:", error)
    return { posts: [], failed: true }
  }
})
