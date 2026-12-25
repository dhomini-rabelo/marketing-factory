import type { ReactNode } from 'react'

type SeoBlockProps = {
  id: string
  title: string
  description: string
  aside?: ReactNode
  children?: ReactNode
}

export function SeoBlock({ id, title, description, aside, children }: SeoBlockProps) {
  const titleId = `${id}-title`

  return (
    <section aria-labelledby={titleId} className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-1.5">
        <div className="flex flex-wrap items-baseline gap-x-2.5">
          <h2 id={titleId} className="font-brand text-[22px] font-extrabold leading-tight tracking-[-0.02em]">
            {title}
          </h2>
          <p className="max-w-[720px] text-[12.5px] text-ink-3">{description}</p>
        </div>
        {aside}
      </header>
      {children}
    </section>
  )
}
