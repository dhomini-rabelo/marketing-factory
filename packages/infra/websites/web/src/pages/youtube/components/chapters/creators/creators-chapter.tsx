import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

export function CreatorsChapter({ research }: { research: StudyResearch }) {
  return (
    <ChapterSection chapterId="creators">
      <ChapterOpening opening={research.chapters.creators.opening} />
    </ChapterSection>
  )
}
