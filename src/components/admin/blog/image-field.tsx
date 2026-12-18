"use client"

import { useRef, useState } from "react"
import { Loader2, Trash2, UploadCloud } from "lucide-react"
import { BlurFrame } from "@/components/blog/blur-frame"
import { uploadBlogImage } from "@/lib/blog/client"
import { input, secondaryButton } from "./ui"

/** Upload (click or drag and drop) or paste the address of a picture. */
export function ImageField({
  label,
  value,
  onChange,
  onBusyChange,
}: {
  label: string
  value: string
  onChange: (url: string) => void
  onBusyChange?: (busy: boolean) => void
}) {
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)

  const upload = async (file: File | undefined) => {
    if (!file || busy) return
    setError("")
    setBusy(true)
    onBusyChange?.(true)
    try {
      onChange(await uploadBlogImage(file))
    } catch (err) {
      setError(err instanceof Error ? err.message : "The image could not be uploaded.")
    } finally {
      setBusy(false)
      onBusyChange?.(false)
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          upload(event.dataTransfer.files[0])
        }}
        aria-label={`Upload ${label.toLowerCase()}`}
        className={`relative block w-full overflow-hidden rounded-sm border-2 border-dashed transition-colors ${
          dragging ? "border-accent bg-accent/10" : "border-border hover:border-accent/60"
        }`}
      >
        {value ? (
          <BlurFrame src={value} alt={label} className="aspect-[16/10]" />
        ) : (
          <span className="flex aspect-[16/10] flex-col items-center justify-center gap-2 p-4 text-sm text-foreground/50">
            <UploadCloud className="h-8 w-8 text-accent" />
            Click or drop an image here
            <span className="text-xs">JPG, PNG, WEBP, GIF or AVIF, up to 5 MB</span>
          </span>
        )}
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center gap-2 bg-background/85 text-sm font-medium">
            <Loader2 className="h-4 w-4 animate-spin text-accent" /> Uploading…
          </span>
        )}
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(event) => {
          upload(event.target.files?.[0])
          event.target.value = ""
        }}
      />

      <div className="flex gap-2">
        <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={`${secondaryButton} flex-1`}>
          <UploadCloud className="h-4 w-4" /> {value ? "Replace" : "Upload"}
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")} disabled={busy} className={secondaryButton}>
            <Trash2 className="h-4 w-4" /> Remove
          </button>
        )}
      </div>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value.trim())}
        placeholder="or paste an image address"
        aria-label={`${label} address`}
        className={`${input} text-xs`}
      />
      {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
    </div>
  )
}
