import type { ReactNode } from 'react'

type SeoBlockProps = {
  id: string
  step: string
  title: string
  description: string
  aside?: ReactNode
  children?: ReactNode
}

export function SeoBlock({ id, step, title, description, aside, children }: SeoBlockProps) {
  const titleId = `${id}-title`

  return (
    <section id={id} aria-labelledby={titleId} className="grid scroll-mt-16 gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div className="flex items-start gap-3">
          <span className="mt-1 grid size-7 flex-none place-items-center rounded-full bg-brand-deep text-[12px] font-bold text-white">
            {step}
          </span>
          <div>
            <h2 id={titleId} className="font-brand text-[22px] font-extrabold leading-tight tracking-[-0.02em]">
              {title}
            </h2>
            <p className="mt-0.5 max-w-[720px] text-[13.5px] text-ink-3">{description}</p>
          </div>
        </div>
        {aside}
      </header>
      {children}
    </section>
  )
}
