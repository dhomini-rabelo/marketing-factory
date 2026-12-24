import { MetricBlock } from '@/pages/seo/components/overview/metric-block'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { PaidToolsStrip } from '@/pages/seo/components/overview/paid-tools-strip'
import { formatCount } from '@/pages/seo/utils/format-count'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { toMetricCompetitor } from '@/pages/youtube/utils/metric-competitor'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'
import { CHANNEL_COLUMNS, MENTION_COLUMNS } from '@/pages/youtube/utils/youtube-columns'
import { YOUTUBE_CONFIDENCE_TEXTS } from '@/pages/youtube/utils/youtube-confidence'

const UNKNOWN_ITEMS = [
  'Quantas pessoas buscam cada termo',
  'Quanto cobram os criadores',
  'Se um vídeo foi anúncio pago',
  'Quantos clientes vieram dos vídeos',
]
const UNKNOWN_REASON = 'não é público'

export function ComparisonBlock({ research }: YoutubeBlockProps) {
  const competitors = research.competitors.map(toMetricCompetitor)

  return (
    <>
      <OverviewSection
        position={1}
        title="Comparativo dos concorrentes"
        note={`${formatCount(competitors.length, 'concorrente', 'concorrentes')} · clique no título de uma coluna para ordenar`}
      >
        <MetricBlock
          title="Canal oficial"
          subtitle="só a aba de vídeos, sem Shorts nem ao vivo, com datas aproximadas"
          competitors={competitors}
          columns={CHANNEL_COLUMNS}
          confidenceTexts={YOUTUBE_CONFIDENCE_TEXTS}
        />
        <ResearchNotes notes={research.notes.officialChannels} className="border-t border-line px-4 py-2" />
        <MetricBlock
          title="Vídeos de terceiros que citam a marca"
          subtitle="contagem da amostra achada nas buscas, não do YouTube inteiro · tom classificado por IA"
          competitors={competitors}
          columns={MENTION_COLUMNS}
          confidenceTexts={YOUTUBE_CONFIDENCE_TEXTS}
        />
        <ResearchNotes notes={research.notes.mentions} className="border-t border-line px-4 py-2" />
      </OverviewSection>
      <PaidToolsStrip items={UNKNOWN_ITEMS} reason={UNKNOWN_REASON} />
    </>
  )
}
