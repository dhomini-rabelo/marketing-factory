import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

export function CustomersChapter({ research }: { research: StudyResearch }) {
  return (
    <ChapterSection chapterId="customers">
      <ChapterOpening opening={research.chapters.customers.opening} />
    </ChapterSection>
  )
}
