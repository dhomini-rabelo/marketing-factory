import type { ReactNode } from 'react'
import { ResearchScopeContext } from '@/layout/contexts/research-scope-context'
import type { ResearchScope } from '@/layout/utils/research/research-scope'

type ChapterSectionProps<ChapterId extends string> = {
  chapterId: ChapterId
  scope: ResearchScope<ChapterId>
  children: ReactNode
}

export function ChapterSection<ChapterId extends string>({ chapterId, scope, children }: ChapterSectionProps<ChapterId>) {
  const chapter = scope.chapters[chapterId]

  return (
    <section
      id={chapter.anchor}
      aria-label={chapter.label}
      className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] content-start gap-3 max-xl:scroll-mt-24"
    >
      <header className="border-b-2 border-ink pb-1.5">
        <h2 className="font-brand text-[22px] font-extrabold">{chapter.label}</h2>
      </header>
      <ResearchScopeContext.Provider value={scope}>{children}</ResearchScopeContext.Provider>
    </section>
  )
}
