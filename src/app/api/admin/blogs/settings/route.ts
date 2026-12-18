import { databaseError, fail, readJson, requireBlogAdmin, succeed, validationError } from "@/lib/blog/admin"
import defaultSettings from "@/lib/blog/default-settings.json"
import { rowToSettings, settingsToRow } from "@/lib/blog/mapping"
import type { BlogSettings } from "@/lib/blog/types"
import { settingsSchema } from "@/lib/blog/validate"

export const dynamic = "force-dynamic"

export async function GET() {
  const auth = await requireBlogAdmin()
  if (auth.response) return auth.response

  const { data, error } = await auth.supabase.from("sn_blog_settings").select("*").eq("id", 1).maybeSingle()
  if (error) return databaseError(error)
  return succeed(rowToSettings(data, defaultSettings as BlogSettings))
}

export async function PUT(request: Request) {
  const auth = await requireBlogAdmin()
  if (auth.response) return auth.response

  const body = await readJson(request)
  if (!body) return fail("The settings could not be read.", 400)
  const parsed = settingsSchema.safeParse(body)
  if (!parsed.success) return validationError(parsed.error)

  const { data, error } = await auth.supabase
    .from("sn_blog_settings")
    .upsert({ id: 1, ...settingsToRow(parsed.data) })
    .select("*")
    .single()
  if (error) return databaseError(error)
  return succeed(rowToSettings(data, defaultSettings as BlogSettings))
}
