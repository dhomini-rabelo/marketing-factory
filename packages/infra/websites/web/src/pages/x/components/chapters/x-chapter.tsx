import type { ReactNode } from 'react'
import { ChapterFrame } from '@/layout/components/research/chapter-frame'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'
import { XChapterOpening } from '@/pages/x/components/chapters/x-chapter-opening'
import { XChapterContext } from '@/pages/x/contexts/x-chapter-context'
import { type XChapterId, X_CHAPTERS } from '@/pages/x/utils/x-chapters'

type XChapterProps = {
  id: XChapterId
  parts?: ChapterPartLink[]
  company?: string
  children?: ReactNode
}

export function XChapter({ id, parts, company, children }: XChapterProps) {
  return (
    <XChapterContext.Provider value={id}>
      <ChapterFrame chapter={X_CHAPTERS[id]}>
        <XChapterOpening id={id} parts={parts} company={company} />
        {children}
      </ChapterFrame>
    </XChapterContext.Provider>
  )
}
