import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import type { StudyResearch } from '@/pages/youtube/utils/chapters'

export function ChannelChapter({ research }: { research: StudyResearch }) {
  return (
    <ChapterSection chapterId="channel">
      <ChapterOpening opening={research.chapters.channel.opening} />
    </ChapterSection>
  )
}
