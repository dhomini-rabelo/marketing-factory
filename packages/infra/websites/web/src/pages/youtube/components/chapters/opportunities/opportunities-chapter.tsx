import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

export function OpportunitiesChapter({ research }: { research: StudyResearch }) {
  return (
    <ChapterSection chapterId="opportunities">
      <ChapterOpening opening={research.chapters.opportunities.opening} />
    </ChapterSection>
  )
}
