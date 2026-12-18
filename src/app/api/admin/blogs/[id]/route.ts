import { completePost, databaseError, fail, readJson, requireBlogAdmin, succeed, validationError } from "@/lib/blog/admin"
import { postToRow, rowToPost } from "@/lib/blog/mapping"
import { postSchema } from "@/lib/blog/validate"

export const dynamic = "force-dynamic"

type Context = { params: Promise<{ id: string }> }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const NOT_FOUND = "This article no longer exists."

async function authorise(context: Context) {
  const auth = await requireBlogAdmin()
  if (auth.response) return { response: auth.response }
  const { id } = await context.params
  if (!UUID.test(id)) return { response: fail(NOT_FOUND, 404) }
  return { response: undefined, supabase: auth.supabase, id }
}

export async function GET(_request: Request, context: Context) {
  const auth = await authorise(context)
  if (auth.response) return auth.response

  const { data, error } = await auth.supabase.from("sn_blog_posts").select("*").eq("id", auth.id).maybeSingle()
  if (error) return databaseError(error)
  if (!data) return fail(NOT_FOUND, 404)
  return succeed(rowToPost(data))
}

/** Saves any subset of fields, for example only the status when unpublishing. */
export async function PATCH(request: Request, context: Context) {
  const auth = await authorise(context)
  if (auth.response) return auth.response

  const body = await readJson(request)
  if (!body) return fail("The article data could not be read.", 400)

  const existing = await auth.supabase.from("sn_blog_posts").select("*").eq("id", auth.id).maybeSingle()
  if (existing.error) return databaseError(existing.error)
  if (!existing.data) return fail(NOT_FOUND, 404)

  const current = rowToPost(existing.data)
  // The database writes dates as "+00:00"; the form check expects the same moment in standard form.
  if (current.publishedAt) current.publishedAt = new Date(current.publishedAt).toISOString()
  const parsed = postSchema.safeParse({ ...current, ...body })
  if (!parsed.success) return validationError(parsed.error)

  const { data, error } = await auth.supabase
    .from("sn_blog_posts")
    .update(postToRow(completePost(parsed.data)))
    .eq("id", auth.id)
    .select("*")
    .maybeSingle()
  if (error) return databaseError(error)
  if (!data) return fail(NOT_FOUND, 404)
  return succeed(rowToPost(data))
}

export async function DELETE(_request: Request, context: Context) {
  const auth = await authorise(context)
  if (auth.response) return auth.response

  const { data, error } = await auth.supabase.from("sn_blog_posts").delete().eq("id", auth.id).select("id")
  if (error) return databaseError(error)
  if (!data?.length) return fail(NOT_FOUND, 404)
  return succeed({ id: auth.id })
}
