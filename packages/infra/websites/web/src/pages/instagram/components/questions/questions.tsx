import { ChapterSection } from '@/pages/instagram/components/questions/chapter-section'
import { QuestionPagesNotice } from '@/pages/instagram/components/questions/question-pages-notice'
import { RESEARCH_CHAPTERS } from '@/pages/instagram/utils/research-questions'

export function Questions() {
  return (
    <>
      <QuestionPagesNotice />
      {RESEARCH_CHAPTERS.map((chapter) => (
        <ChapterSection key={chapter.label} chapter={chapter} />
      ))}
    </>
  )
}
