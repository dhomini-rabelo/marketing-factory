import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { OpportunitiesCrossReading } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-cross-reading'
import { OpportunitiesGaps } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-gaps'
import { OpportunitiesSuggestions } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-suggestions'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeDate } from '@/pages/channel/tiktok/utils/round-values'

const SHORTCUTS = [
  { id: 'oportunidades-leitura-cruzada', label: 'Leitura cruzada' },
  { id: 'oportunidades-espacos', label: 'Espaços vazios' },
  { id: 'oportunidades-sugestoes', label: 'Sugestões e testes' },
]

export function OpportunitiesSection() {
  const { round } = useTiktokRound()
  const { opening } = round.data.opportunities

  return (
    <ResearchSection id={TiktokChapterId.OPPORTUNITIES} title="Oportunidades">
      <ChapterOpening opening={opening} shortcuts={SHORTCUTS} />
      <ChapterPart
        id="oportunidades-leitura-cruzada"
        title="Leitura cruzada"
        note="cada dor: o que o cliente diz, quem promete, quem é criticado e se há conteúdo"
      >
        <OpportunitiesCrossReading />
      </ChapterPart>
      <ChapterPart id="oportunidades-espacos" title="Espaços vazios" note="hipóteses para conferir, não conclusões">
        <OpportunitiesGaps />
      </ChapterPart>
      <ChapterPart
        id="oportunidades-sugestoes"
        title="Sugestões e testes"
        note={`o que testar e quem procurar, pela rodada de ${describeDate(round.data.collectedAt)}`}
      >
        <OpportunitiesSuggestions />
      </ChapterPart>
    </ResearchSection>
  )
}
