import { databaseError, fail, requireBlogAdmin, succeed } from "@/lib/blog/admin"
import { isMissingSetup } from "@/lib/blog/mapping"

export const dynamic = "force-dynamic"

const BUCKET = "sn-blog-images"
const MAX_BYTES = 5 * 1024 * 1024

/** Recognises the picture type from the file's own first bytes, not from its name. */
function detectImage(bytes: Buffer): { type: string; extension: string } | null {
  const ascii = (start: number, end: number) => bytes.subarray(start, end).toString("latin1")
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { type: "image/jpeg", extension: "jpg" }
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { type: "image/png", extension: "png" }
  if (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a") return { type: "image/gif", extension: "gif" }
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { type: "image/webp", extension: "webp" }
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return { type: "image/avif", extension: "avif" }
  return null
}

export async function POST(request: Request) {
  const auth = await requireBlogAdmin()
  if (auth.response) return auth.response

  const tooLarge = "The image is too large. The maximum size is 5 MB."
  // Checked before reading: very large requests arrive cut short and could not be read at all.
  if (Number(request.headers.get("content-length")) > MAX_BYTES + 100_000) return fail(tooLarge, 400)

  let file: FormDataEntryValue | null = null
  try {
    file = (await request.formData()).get("file")
  } catch {
    return fail("The upload could not be read.", 400)
  }
  if (!file || typeof file === "string") return fail("Please choose an image.", 400)
  if (file.size > MAX_BYTES) return fail(tooLarge, 400)

  const bytes = Buffer.from(await file.arrayBuffer())
  const image = detectImage(bytes)
  if (!image) return fail("Please upload a JPG, PNG, WEBP, GIF or AVIF image.", 400)

  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${image.extension}`
  const storage = auth.supabase.storage.from(BUCKET)
  const { error } = await storage.upload(path, bytes, { contentType: image.type, cacheControl: "31536000" })
  if (error) {
    if (isMissingSetup(error)) return databaseError(error)
    console.warn("Blog image upload failed:", error.message)
    return fail(`The image could not be uploaded: ${error.message}`, 500)
  }

  return succeed({ url: storage.getPublicUrl(path).data.publicUrl }, 201)
}
