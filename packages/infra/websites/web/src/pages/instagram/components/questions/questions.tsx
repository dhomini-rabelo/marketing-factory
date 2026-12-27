import { ChapterSection } from '@/pages/instagram/components/questions/chapter-section'
import { QuestionAnswersNotice } from '@/pages/instagram/components/questions/question-answers-notice'
import { QuestionPagesNotice } from '@/pages/instagram/components/questions/question-pages-notice'
import { RESEARCH_CHAPTERS } from '@/pages/instagram/utils/research-questions'

export function Questions() {
  return (
    <>
      <QuestionAnswersNotice />
      <QuestionPagesNotice />
      {RESEARCH_CHAPTERS.map((chapter) => (
        <ChapterSection key={chapter.label} chapter={chapter} />
      ))}
    </>
  )
}
