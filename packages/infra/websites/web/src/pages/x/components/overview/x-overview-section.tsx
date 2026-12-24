import type { ReactNode } from 'react'

type XOverviewSectionProps = {
  title: string
  seal?: ReactNode
  note?: string
  lead?: string | null
  children: ReactNode
}

export function XOverviewSection({ title, seal, note, lead, children }: XOverviewSectionProps) {
  return (
    <section aria-label={title} className="grid min-w-0 gap-2.5">
      <div className="flex flex-wrap items-baseline gap-2.5">
        <h2 className="text-lg font-bold">{title}</h2>
        {seal}
        {note && <span className="text-xs text-ink-3">{note}</span>}
      </div>
      {lead && <p className="font-semibold">{lead}</p>}
      {children}
    </section>
  )
}
