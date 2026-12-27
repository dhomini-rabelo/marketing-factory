import type { ReactNode } from 'react'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { useXChapterId } from '@/pages/x/contexts/x-chapter-context'
import { buildXPeoplePartId, type XPeoplePartKey } from '@/pages/x/utils/x-people'

type XPeoplePartProps = {
  part: XPeoplePartKey
  title: string
  note?: string
  children: ReactNode
}

export function XPeoplePart({ part, title, note, children }: XPeoplePartProps) {
  const chapterId = useXChapterId()

  return (
    <ChapterPart id={buildXPeoplePartId(chapterId, part)} title={title} note={note}>
      {children}
    </ChapterPart>
  )
}
