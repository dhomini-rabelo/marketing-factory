import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { formatCoverage } from '@/pages/youtube/utils/competitor-videos'
import { formatDuration } from '@/pages/youtube/utils/format-youtube-values'

const REPRESENTATIVE_SHARE = 0.5

type ChannelStat = {
  label: string
  value: number | null
  missingReason: string
  format?: (value: number) => string
}

function readStats(competitor: YoutubeCompetitor): ChannelStat[] {
  const notListed = 'Canal sem lista de vídeos coletada.'
  return [
    { label: 'Inscritos', value: competitor.subscribers, missingReason: 'A coleta não conferiu os inscritos.' },
    { label: 'Vídeos que o canal informa', value: competitor.videosReported, missingReason: 'O canal não informa o total.' },
    { label: 'Vídeos lidos', value: competitor.videosListed, missingReason: notListed },
    { label: 'Visualizações do vídeo do meio (mediana)', value: competitor.medianViews, missingReason: notListed },
    { label: 'Maior vídeo, em visualizações', value: competitor.maxViews, missingReason: notListed },
    { label: 'Lidos publicados nos últimos 30 dias', value: competitor.videosLast30Days, missingReason: notListed },
    { label: 'Lidos publicados nos últimos 90 dias', value: competitor.videosLast90Days, missingReason: notListed },
    { label: 'Lidos publicados nos últimos 365 dias', value: competitor.videosLast365Days, missingReason: notListed },
    { label: 'Duração mediana', value: competitor.medianDurationSeconds, missingReason: notListed, format: formatDuration },
  ]
}

export function ChannelNumbers({ competitor }: { competitor: YoutubeCompetitor }) {
  const { videosListed, videosReported } = competitor
  const isPartial = videosReported !== null && videosListed < videosReported
  const isSmallShare = videosReported !== null && videosListed < videosReported * REPRESENTATIVE_SHARE

  return (
    <OverviewSection position={1} title="Números do canal" note="canal oficial · o que a coleta leu">
      <dl className="grid grid-cols-5 gap-x-4 gap-y-3 border-t border-line px-4 py-3">
        {readStats(competitor).map((stat) => (
          <div key={stat.label} data-numero={stat.label} className="grid content-between gap-1">
            <dt className="text-[11.5px] font-bold text-ink-3">{stat.label}</dt>
            <dd className="text-[22px] font-extrabold leading-tight tabular-nums">
              {stat.value === null ? <NotMeasured reason={stat.missingReason} /> : (stat.format ?? formatNumber)(stat.value)}
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-1 border-t border-line px-4 py-2 text-[12.5px] text-ink-2">
        {isPartial && (
          <p>
            <b className="text-ink">Leitura parcial: {formatCoverage(competitor)}.</b>{' '}
            {isSmallShare
              ? 'O ritmo e os números calculados não representam o canal inteiro.'
              : 'O ritmo e os números calculados valem só para os vídeos lidos.'}
          </p>
        )}
        <p>A coleta leu só a aba de vídeos, sem Shorts nem transmissões ao vivo. As datas são aproximadas.</p>
      </div>
    </OverviewSection>
  )
}
