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
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div>
          <h2 id={titleId} className="font-brand text-[22px] font-extrabold leading-tight tracking-[-0.02em]">
            {title}
          </h2>
          <p className="mt-0.5 max-w-[720px] text-[13.5px] text-ink-3">{description}</p>
        </div>
        {aside}
      </header>
      {children}
    </section>
  )
}
