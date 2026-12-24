import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { removeCompetitorNotes } from '@/pages/youtube/components/overview/top-videos/remove-competitor-notes'
import { VideoGroupCards } from '@/pages/youtube/components/overview/top-videos/video-group-cards'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

export function TopVideosBlock({ research }: YoutubeBlockProps) {
  const { competitors, notes } = research
  const names = competitors.map(({ name }) => name)

  return (
    <OverviewSection
      position={3}
      title="Vídeos dos concorrentes que renderam"
      note="só a aba de vídeos de cada canal, sem Shorts nem transmissões · datas aproximadas"
    >
      <BlockPart title="Acima do normal" note="ao menos 10 vezes a mediana do canal e 10 vezes os inscritos · possível divulgação paga, sem prova">
        <VideoGroupCards group="outliers" competitors={competitors} />
        <ResearchNotes notes={removeCompetitorNotes(notes.outliers, names)} className="px-4 pb-3" />
      </BlockPart>
      <BlockPart title="O que rende no dia a dia" note="os mais vistos, sem os acima do normal">
        <VideoGroupCards group="everyday" competitors={competitors} />
        <ResearchNotes notes={removeCompetitorNotes(notes.everyday, names)} className="px-4 pb-4" />
      </BlockPart>
    </OverviewSection>
  )
}
