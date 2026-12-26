import type { ReactNode } from 'react'

type AnalysisPartProps = {
  id: string
  title: string
  note?: string
  children: ReactNode
}

export function AnalysisPart({ id, title, note, children }: AnalysisPartProps) {
  return (
    <div
      id={id}
      data-parte={id}
      className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] content-start gap-3 pt-2 max-xl:scroll-mt-24"
    >
      <header className="flex flex-wrap items-baseline gap-x-2.5 border-b border-line pb-1">
        <h3 className="font-brand text-[18px] font-extrabold">{title}</h3>
        {note && <p className="text-[12px] text-ink-3">{note}</p>}
      </header>
      {children}
    </div>
  )
}
