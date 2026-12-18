import { NextResponse } from "next/server"
import type { ZodError } from "zod"
import { createClient } from "@/lib/supabase/server"
import { isMissingSetup } from "./mapping"
import { makeExcerpt } from "./utils"
import type { BlogPostInput } from "./types"

export const SETUP_MESSAGE =
  "The blog database is not set up yet. Run supabase/migrations/20261128_create_blog.sql in the Supabase SQL Editor."

export function succeed(data: unknown, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function fail(error: string, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, error, ...extra }, { status })
}

type ServerClient = Awaited<ReturnType<typeof createClient>>
export type AdminAccess =
  | { response: NextResponse; supabase?: undefined }
  | { response?: undefined; supabase: ServerClient }

/**
 * Allows a request only for a signed-in admin or store manager. All database work
 * runs as that person, so the database security rules apply as a second check.
 */
export async function requireBlogAdmin(): Promise<AdminAccess> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return { response: fail("Please sign in to the admin panel again.", 401) }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
    if (profile?.role !== "admin" && profile?.role !== "store_manager") {
      return { response: fail("Your account is not allowed to manage the blog.", 403) }
    }
    return { supabase }
  } catch (error) {
    console.warn("Blog admin check failed:", error)
    return { response: fail("Could not verify your account. Please try again.", 503) }
  }
}

export function databaseError(error: { code?: string; message?: string }) {
  if (isMissingSetup(error)) return fail(SETUP_MESSAGE, 503, { setupRequired: true })
  if (error.code === "23505") return fail("Another article already uses this web address (slug).", 409)
  if (error.code === "42501" || /row-level security/i.test(error.message || "")) {
    return fail("The database did not allow this change for your account.", 403)
  }
  console.warn("Blog database error:", error.message)
  return fail("The database could not complete this request. Please try again.", 500)
}

export function validationError(error: ZodError) {
  const issue = error.issues[0]
  return fail(issue?.message || "Please check the form.", 400, { field: issue?.path.join(".") })
}

/** Fills in the values an admin is allowed to leave empty. */
export function completePost(post: BlogPostInput): BlogPostInput {
  return {
    ...post,
    excerpt: post.excerpt || makeExcerpt(post.content),
    author: post.author || "SN AttarWala",
    publishedAt: post.status === "published" ? post.publishedAt || new Date().toISOString() : post.publishedAt,
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json()
    return body && typeof body === "object" && !Array.isArray(body) ? body : null
  } catch {
    return null
  }
}
