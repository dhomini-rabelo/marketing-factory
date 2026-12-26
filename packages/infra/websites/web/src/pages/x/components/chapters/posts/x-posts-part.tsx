import type { ReactNode } from 'react'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { useXChapterId } from '@/pages/x/contexts/x-chapter-context'

type XPostsPartProps = {
  part: string
  title: string
  note?: string
  children: ReactNode
}

export function XPostsPart({ part, title, note, children }: XPostsPartProps) {
  const chapterId = useXChapterId()

  return (
    <ChapterPart id={`x-${chapterId ?? 'posts'}-${part}`} title={title} note={note}>
      <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {children}
      </section>
    </ChapterPart>
  )
}
