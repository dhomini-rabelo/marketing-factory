import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

export function CompetitorsChapter({ research }: { research: StudyResearch }) {
  return (
    <ChapterSection chapterId="competitors">
      <ChapterOpening opening={research.chapters.competitors.opening} />
    </ChapterSection>
  )
}
