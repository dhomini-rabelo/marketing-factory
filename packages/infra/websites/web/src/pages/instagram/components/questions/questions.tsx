import { ChapterSection } from '@/pages/instagram/components/questions/chapter-section'
import { RESEARCH_CHAPTERS } from '@/pages/instagram/utils/research-questions'

export function Questions() {
  return (
    <>
      {RESEARCH_CHAPTERS.map((chapter) => (
        <ChapterSection key={chapter.label} chapter={chapter} />
      ))}
    </>
  )
}
