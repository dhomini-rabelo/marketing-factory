import type { ReactNode } from 'react'
import type { ResearchChapterLink } from '@/layout/utils/research/research-scope'

type ChapterFrameProps = {
  chapter: ResearchChapterLink
  children: ReactNode
}

export function ChapterFrame({ chapter, children }: ChapterFrameProps) {
  return (
    <section
      id={chapter.anchor}
      aria-label={chapter.label}
      className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] content-start gap-3 max-xl:scroll-mt-24"
    >
      <header className="border-b-2 border-ink pb-1.5">
        <h2 className="font-brand text-[22px] font-extrabold">{chapter.label}</h2>
      </header>
      {children}
    </section>
  )
}
