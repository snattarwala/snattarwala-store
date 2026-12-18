import { completePost, databaseError, fail, readJson, requireBlogAdmin, succeed, validationError } from "@/lib/blog/admin"
import { postToRow, rowToPost } from "@/lib/blog/mapping"
import { postSchema } from "@/lib/blog/validate"

export const dynamic = "force-dynamic"

/** All articles, including drafts and scheduled ones. */
export async function GET() {
  const auth = await requireBlogAdmin()
  if (auth.response) return auth.response

  const { data, error } = await auth.supabase.from("sn_blog_posts").select("*")
  if (error) return databaseError(error)
  return succeed((data || []).map(rowToPost))
}

export async function POST(request: Request) {
  const auth = await requireBlogAdmin()
  if (auth.response) return auth.response

  const body = await readJson(request)
  if (!body) return fail("The article data could not be read.", 400)
  const parsed = postSchema.safeParse(body)
  if (!parsed.success) return validationError(parsed.error)

  const { data, error } = await auth.supabase
    .from("sn_blog_posts")
    .insert(postToRow(completePost(parsed.data)))
    .select("*")
    .single()
  if (error) return databaseError(error)
  return succeed(rowToPost(data), 201)
}
