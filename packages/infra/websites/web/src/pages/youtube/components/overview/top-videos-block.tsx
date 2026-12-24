import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { VideoGroupCards } from '@/pages/youtube/components/overview/top-videos/video-group-cards'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

export function TopVideosBlock({ research }: YoutubeBlockProps) {
  const { competitors, notes } = research

  return (
    <OverviewSection
      position={3}
      title="Vídeos dos concorrentes que renderam"
      note="só a aba de vídeos de cada canal, sem Shorts nem transmissões · datas aproximadas"
    >
      <h4 className="border-t border-line px-5 pt-3 text-[13.5px] font-bold">
        Fora da curva
        <span className="ml-2 text-xs font-normal text-ink-3">
          ao menos 10 vezes a mediana do canal e 10 vezes os inscritos · possível divulgação paga, sem prova
        </span>
      </h4>
      <ResearchNotes notes={notes.outliers} className="px-5 py-2" />
      <VideoGroupCards group="outliers" competitors={competitors} />
      <h4 className="border-t border-line px-5 pt-3 text-[13.5px] font-bold">
        O que rende no dia a dia
        <span className="ml-2 text-xs font-normal text-ink-3">os mais vistos, sem os fora da curva</span>
      </h4>
      <ResearchNotes notes={notes.everyday} className="px-5 py-2" />
      <VideoGroupCards group="everyday" competitors={competitors} />
    </OverviewSection>
  )
}
