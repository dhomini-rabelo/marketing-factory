import type { ReactNode } from 'react'
import type { ChapterId } from '@/api/models/youtube-research-chapters'
import { CHAPTERS } from '@/pages/youtube/utils/chapters'

type ChapterSectionProps = {
  chapterId: ChapterId
  children: ReactNode
}

export function ChapterSection({ chapterId, children }: ChapterSectionProps) {
  const chapter = CHAPTERS[chapterId]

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
