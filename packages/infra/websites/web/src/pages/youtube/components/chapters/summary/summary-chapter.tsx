import type { YoutubeResearch } from '@/api/models/youtube-research'
import { ConclusionList } from '@/layout/components/research/conclusion-list'
import { ReadingCoverage } from '@/layout/components/research/reading-coverage'
import { SampleCounts } from '@/pages/youtube/components/chapters/summary/sample-counts'
import { TopicHighlights } from '@/pages/youtube/components/chapters/summary/topic-highlights'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { buildYoutubeResearchScope } from '@/pages/youtube/utils/youtube-research-scope'

const SUMMARY_PARTS = [
  { id: 'resumo-conteudo', label: 'O que o conteúdo criado mostra' },
  { id: 'conclusoes', label: 'Conclusões' },
  { id: 'coleta', label: 'O que foi lido' },
]

export function SummaryChapter({ research }: { research: YoutubeResearch }) {
  const { summary } = research.chapters
  const parts = research.topics ? SUMMARY_PARTS : SUMMARY_PARTS.filter((part) => part.id !== 'resumo-conteudo')

  return (
    <ChapterSection chapterId="summary" scope={buildYoutubeResearchScope(research.homeMarket)}>
      <ChapterOpening opening={summary.opening} parts={parts} />
      {research.topics && (
        <ChapterPart
          id="resumo-conteudo"
          title="O que o conteúdo criado mostra"
          note="temas com mais vídeos que renderam, entre os que têm 5 ou mais para comparar · não é taxa de sucesso"
        >
          <TopicHighlights data={research.topics} />
        </ChapterPart>
      )}
      <ChapterPart id="conclusoes" title="Conclusões" note="cada uma com as evidências que a sustentam">
        <ConclusionList conclusions={summary.conclusions} />
      </ChapterPart>
      <ChapterPart id="coleta" title="O que foi lido">
        <ReadingCoverage reading={summary.reading}>
          <SampleCounts sample={research.sample} topics={research.topics} />
        </ReadingCoverage>
      </ChapterPart>
    </ChapterSection>
  )
}
