import type { ReactNode } from 'react'
import { ChapterNav } from '@/layout/components/research/chapter-nav'
import type { ResearchChapterLink } from '@/layout/utils/research/research-scope'

type ResearchDocumentProps = {
  chapters: ResearchChapterLink[]
  barContent: ReactNode
  children: ReactNode
}

export function ResearchDocument({ chapters, barContent, children }: ResearchDocumentProps) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-5 break-words [contain:inline-size]">
      <ChapterNav chapters={chapters}>{barContent}</ChapterNav>
      <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-8">{children}</div>
    </div>
  )
}
