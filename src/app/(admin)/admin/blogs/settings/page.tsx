"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ExternalLink, Loader2, Save } from "lucide-react"
import { ImageField } from "@/components/admin/blog/image-field"
import { Card, Field, Notice, PageHeader, SetupCard, input, primaryButton, secondaryButton } from "@/components/admin/blog/ui"
import { BlogBanner } from "@/components/blog/blog-banner"
import { blogApi } from "@/lib/blog/client"
import type { BlogSettings } from "@/lib/blog/types"

export default function BlogSettingsPage() {
  const [settings, setSettings] = useState<BlogSettings | null>(null)
  const [loadError, setLoadError] = useState("")
  const [setupRequired, setSetupRequired] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const load = useCallback(async () => {
    setLoadError("")
    const result = await blogApi<BlogSettings>("/settings")
    setSetupRequired(!!result.setupRequired)
    if (result.success && result.data) setSettings(result.data)
    else if (!result.setupRequired) setLoadError(result.error || "Could not load the settings.")
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const update = (changes: Partial<BlogSettings>) => {
    setMessage(null)
    setSettings((current) => (current ? { ...current, ...changes } : current))
  }

  const save = async () => {
    if (!settings) return
    setSaving(true)
    setMessage(null)
    const result = await blogApi<BlogSettings>("/settings", "PUT", settings)
    setSaving(false)
    if (!result.success || !result.data) {
      return setMessage({ type: "error", text: result.error || "The settings could not be saved." })
    }
    setSettings(result.data)
    setMessage({ type: "success", text: "Saved. The blog page now shows your changes." })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Blog Page Settings" description="Change the banner and headings of your blog page.">
        <Link href="/admin/blogs" className={secondaryButton}>
          <ArrowLeft className="h-4 w-4" /> All articles
        </Link>
        <a href="/blog" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
          <ExternalLink className="h-4 w-4" /> View blog
        </a>
        <button type="button" onClick={save} disabled={!settings || saving || uploading} className={primaryButton}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save changes
        </button>
      </PageHeader>

      {message && <Notice type={message.type}>{message.text}</Notice>}
      {loadError && <Notice type="error">{loadError}</Notice>}
      {setupRequired && <SetupCard onRetry={load} />}

      {!settings && !loadError && !setupRequired && (
        <div className="flex items-center justify-center gap-3 py-24 text-sm text-foreground/60">
          <Loader2 className="h-5 w-5 animate-spin text-accent" /> Loading…
        </div>
      )}

      {settings && !setupRequired && (
        <>
          <div className="overflow-hidden rounded-lg border border-border">
            <BlogBanner settings={settings} />
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
            <Card title="Banner image">
              <ImageField label="Banner image" value={settings.bannerImage} onChange={(bannerImage) => update({ bannerImage })} onBusyChange={setUploading} />
              <p className="text-xs text-foreground/45">A wide picture works best, about 1600 × 700 pixels.</p>
            </Card>

            <Card title="Text">
              <Field label="Small heading">
                <input className={input} maxLength={80} value={settings.bannerEyebrow} onChange={(e) => update({ bannerEyebrow: e.target.value })} />
              </Field>
              <Field label="Banner title">
                <input className={input} maxLength={120} value={settings.bannerTitle} onChange={(e) => update({ bannerTitle: e.target.value })} />
              </Field>
              <Field label="Banner description">
                <textarea className={input} rows={3} maxLength={300} value={settings.bannerSubtitle} onChange={(e) => update({ bannerSubtitle: e.target.value })} />
              </Field>
              <Field label="Heading above the articles">
                <input className={input} maxLength={150} value={settings.listHeading} onChange={(e) => update({ listHeading: e.target.value })} />
              </Field>
              <Field label="Article order">
                <select className={input} value={settings.sortOrder} onChange={(e) => update({ sortOrder: e.target.value as BlogSettings["sortOrder"] })}>
                  <option value="oldest">Oldest first (the order they were published)</option>
                  <option value="newest">Newest first</option>
                </select>
              </Field>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
