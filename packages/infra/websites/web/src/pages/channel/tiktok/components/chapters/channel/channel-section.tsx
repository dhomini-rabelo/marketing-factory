import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ChannelCases } from '@/pages/channel/tiktok/components/chapters/channel/channel-cases'
import { ChannelMeasuresTable } from '@/pages/channel/tiktok/components/chapters/channel/channel-measures-table'
import { ChannelReachPair } from '@/pages/channel/tiktok/components/chapters/channel/channel-reach-pair'
import { ChannelTrendingPair } from '@/pages/channel/tiktok/components/chapters/channel/channel-trending-pair'
import { InitialResearchContent } from '@/pages/channel/tiktok/components/initial-research-content'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { INITIAL_RESEARCH_ID } from '@/pages/channel/tiktok/utils/page-parts'

const SHORTCUTS = [
  { id: 'canal-medidas', label: 'O que os estudos medem' },
  { id: 'canal-uso', label: 'Uso e busca' },
  { id: 'canal-alta', label: 'Em alta' },
  { id: 'canal-casos', label: 'Casos de software' },
  { id: INITIAL_RESEARCH_ID, label: 'Pesquisa inicial' },
]

export function ChannelSection() {
  const { projectId, isNotCollected, round } = useTiktokRound()
  const { opening, measures, reach, trending, cases } = round.data.channel

  return (
    <ResearchSection id={TiktokChapterId.CHANNEL} title="Canal">
      <ChapterOpening opening={opening} shortcuts={SHORTCUTS} />
      <ChapterPart id="canal-medidas" title="O que os estudos medem" note="medido por terceiros, fora da categoria do seu produto em boa parte; leia o que cada um não prova">
        <ChannelMeasuresTable measures={measures} />
      </ChapterPart>
      <ChapterPart id="canal-uso" title="Uso e busca" note="alcance de anúncio não é usuário ativo">
        <ChannelReachPair reach={reach} />
      </ChapterPart>
      <ChapterPart id="canal-alta" title="Em alta" note="vem de buscas no Google, imprensa e previsões: nada foi medido dentro do TikTok">
        <ChannelTrendingPair trending={trending} />
      </ChapterPart>
      <ChapterPart id="canal-casos" title="Casos de software no TikTok" note="nenhum prova que o mesmo vale para o seu produto">
        <ChannelCases cases={cases} />
      </ChapterPart>
      <ChapterPart id={INITIAL_RESEARCH_ID} title="Pesquisa inicial" note="a nota e os achados do canal, como hoje">
        <InitialResearchContent projectId={projectId} isNotCollected={isNotCollected} />
      </ChapterPart>
    </ResearchSection>
  )
}
