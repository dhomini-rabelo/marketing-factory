import type { ReactNode } from 'react'

type SectionPartProps = {
  title: string
  note?: string
  children: ReactNode
}

export function SectionPart({ title, note, children }: SectionPartProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-2 pt-2">
      <header className="flex flex-wrap items-baseline gap-x-2.5 border-b border-line pb-1">
        <h3 className="font-brand text-[18px] font-extrabold">{title}</h3>
        {note && <p className="text-[12px] text-ink-3">{note}</p>}
      </header>
      {children}
    </div>
  )
}
