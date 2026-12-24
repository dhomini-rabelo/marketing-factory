import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

export function MarketChapter({ research }: { research: StudyResearch }) {
  return (
    <ChapterSection chapterId="market">
      <ChapterOpening opening={research.chapters.market.opening} />
    </ChapterSection>
  )
}
