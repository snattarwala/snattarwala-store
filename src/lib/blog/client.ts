import { compressImageFile } from "@/lib/image-compressor"

/** Browser-side helpers for the blog pages of the admin panel. */

export interface ApiResult<T> {
  success: boolean
  data?: T
  error?: string
  setupRequired?: boolean
}

export async function blogApi<T>(path: string, method = "GET", body?: unknown): Promise<ApiResult<T>> {
  try {
    const isForm = body instanceof FormData
    const response = await fetch(`/api/admin/blogs${path}`, {
      method,
      cache: "no-store",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
    })
    return await response.json()
  } catch {
    return { success: false, error: "Could not reach the server. Check your connection and try again." }
  }
}

/** Shrinks a picture in the browser, uploads it and returns its web address. */
export async function uploadBlogImage(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) {
    throw new Error("Please choose a JPG, PNG, WEBP, GIF or AVIF image.")
  }
  const form = new FormData()
  form.append("file", await compressImageFile(file, 1600, 0.85))
  const result = await blogApi<{ url: string }>("/upload", "POST", form)
  if (!result.success || !result.data) throw new Error(result.error || "The image could not be uploaded.")
  return result.data.url
}
