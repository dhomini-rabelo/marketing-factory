import type { YoutubeResearch } from '@/api/models/youtube-research'
import { ConclusionList } from '@/pages/youtube/components/chapters/summary/conclusion-list'
import { ReadingCoverage } from '@/pages/youtube/components/chapters/summary/reading-coverage'
import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterPart } from '@/pages/youtube/components/study/chapter-part'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'

const SUMMARY_PARTS = [
  { id: 'conclusoes', label: 'Conclusões' },
  { id: 'coleta', label: 'O que foi lido' },
]

export function SummaryChapter({ research }: { research: YoutubeResearch }) {
  const { summary } = research.chapters

  return (
    <ChapterSection chapterId="summary">
      <ChapterOpening opening={summary.opening} parts={SUMMARY_PARTS} />
      <ChapterPart id="conclusoes" title="Conclusões" note="cada uma com as evidências que a sustentam">
        <ConclusionList conclusions={summary.conclusions} />
      </ChapterPart>
      <ChapterPart id="coleta" title="O que foi lido">
        <ReadingCoverage sample={research.sample} reading={summary.reading} />
      </ChapterPart>
    </ChapterSection>
  )
}
