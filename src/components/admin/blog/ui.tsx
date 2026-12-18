import type { ReactNode } from "react"
import { AlertTriangle, CheckCircle2, Database } from "lucide-react"

export const input =
  "w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-foreground/35 focus:border-accent"
export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-sm bg-accent px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-sm transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-sm border border-border bg-card px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-foreground/75 transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"

export function PageHeader({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-b border-border/50 pb-6 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-widest text-accent">Blog Management</span>
        <h1 className="font-heading text-3xl font-bold text-foreground break-words">{title}</h1>
        <p className="mt-1 text-sm text-foreground/60">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-border/60 bg-card p-4 md:p-5">
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      {children}
    </section>
  )
}

/** A labelled form field. `count` shows how much of the recommended length is used. */
export function Field({
  label,
  hint,
  count,
  children,
}: {
  label: string
  hint?: string
  count?: { value: number; recommended: number }
  children: ReactNode
}) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wider text-foreground/60">
        {label}
        {count && (
          <span className={`font-medium normal-case ${count.value > count.recommended ? "text-amber-600" : "text-foreground/40"}`}>
            {count.value}/{count.recommended}
          </span>
        )}
      </span>
      {children}
      {hint && <span className="block text-xs leading-relaxed text-foreground/45">{hint}</span>}
    </label>
  )
}

export function Notice({ type, children }: { type: "success" | "error"; children: ReactNode }) {
  const Icon = type === "success" ? CheckCircle2 : AlertTriangle
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-sm border px-4 py-3 text-sm ${
        type === "success"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
          : "border-rose-500/30 bg-rose-500/10 text-rose-700"
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  )
}

/** Shown until the database tables have been created. */
export function SetupCard({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-accent/40 bg-accent/5 p-6 md:p-8">
      <Database className="h-8 w-8 text-accent" />
      <h2 className="mt-4 font-heading text-xl font-bold">One-time database setup needed</h2>
      <p className="mt-2 max-w-2xl text-sm text-foreground/65">
        The website is showing the starter articles for now. To create, edit and delete articles here, set up the blog
        database once:
      </p>
      <ol className="mt-4 max-w-2xl list-decimal space-y-2 pl-5 text-sm text-foreground/80">
        <li>Open your project in the Supabase dashboard and go to <strong>SQL Editor</strong>.</li>
        <li>
          Open the file <code className="break-all rounded bg-secondary px-1.5 py-0.5 text-xs">supabase/migrations/20261128_create_blog.sql</code>,
          copy everything in it and paste it into a new query.
        </li>
        <li>Click <strong>Run</strong>, then come back here and press the button below.</li>
      </ol>
      <button type="button" onClick={onRetry} className={`${primaryButton} mt-6`}>Check again</button>
    </div>
  )
}
