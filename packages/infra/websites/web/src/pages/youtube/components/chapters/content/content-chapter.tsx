import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

export function ContentChapter({ research }: { research: StudyResearch }) {
  return (
    <ChapterSection chapterId="content">
      <ChapterOpening opening={research.chapters.content.opening} />
    </ChapterSection>
  )
}
