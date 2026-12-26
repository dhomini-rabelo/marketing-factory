import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { RoundCoverage } from '@/pages/channel/tiktok/components/chapters/summary/round-coverage'
import { SummaryConclusions } from '@/pages/channel/tiktok/components/chapters/summary/summary-conclusions'
import { WebReading } from '@/pages/channel/tiktok/components/chapters/summary/web-reading'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ChapterShortcuts } from '@/pages/channel/tiktok/components/shared/chapter-shortcuts'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

const SHORTCUTS = [
  { id: 'conclusoes', label: 'Conclusões' },
  { id: 'coleta', label: 'O que foi lido' },
]

export function SummarySection() {
  const { summary, web } = useTiktokRound().round.data

  return (
    <ResearchSection id={TiktokChapterId.SUMMARY} title="Resumo">
      {summary.opening ? (
        <ChapterOpening opening={summary.opening} shortcuts={SHORTCUTS} />
      ) : (
        <ChapterShortcuts label="Partes do resumo" shortcuts={SHORTCUTS} />
      )}
      <ChapterPart id="conclusoes" title="Conclusões" note="cada uma com as evidências que a sustentam">
        <SummaryConclusions summary={summary} />
      </ChapterPart>
      <ChapterPart id="coleta" title="O que foi lido">
        <WebReading web={web} />
        <RoundCoverage />
      </ChapterPart>
    </ResearchSection>
  )
}
