import type { ReactNode } from 'react'

type SectionProps = {
  id?: string
  title: string
  note?: string
  children: ReactNode
}

export function Section({ id, title, note, children }: SectionProps) {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-label={title}
      className="grid scroll-mt-16 max-xl:scroll-mt-24 grid-cols-[minmax(0,1fr)] content-start gap-3"
    >
      <header className="flex flex-wrap items-baseline gap-x-2.5 border-b-2 border-ink pb-1.5">
        <h2 className="font-brand text-[22px] font-extrabold">{title}</h2>
        {note && <p className="text-[12.5px] text-ink-3">{note}</p>}
      </header>
      {children}
    </section>
  )
}
