const STYLES = {
  published: "bg-emerald-500/10 text-emerald-700",
  scheduled: "bg-sky-500/10 text-sky-700",
  draft: "bg-amber-500/10 text-amber-700",
}

export function StatusBadge({ status }: { status: keyof typeof STYLES }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${STYLES[status]}`}>
      {status}
    </span>
  )
}
