import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

export function SummaryChapter({ research }: { research: StudyResearch }) {
  return (
    <ChapterSection chapterId="summary">
      <ChapterOpening opening={research.chapters.summary.opening} />
    </ChapterSection>
  )
}
