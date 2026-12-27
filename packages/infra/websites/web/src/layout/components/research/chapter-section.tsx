import type { ReactNode } from 'react'
import { ChapterFrame } from '@/layout/components/research/chapter-frame'
import { ResearchScopeContext } from '@/layout/contexts/research-scope-context'
import type { ResearchScope } from '@/layout/utils/research/research-scope'

type ChapterSectionProps<ChapterId extends string> = {
  chapterId: ChapterId
  scope: ResearchScope<ChapterId>
  children: ReactNode
}

export function ChapterSection<ChapterId extends string>({ chapterId, scope, children }: ChapterSectionProps<ChapterId>) {
  return (
    <ChapterFrame chapter={scope.chapters[chapterId]}>
      <ResearchScopeContext.Provider value={scope}>{children}</ResearchScopeContext.Provider>
    </ChapterFrame>
  )
}
