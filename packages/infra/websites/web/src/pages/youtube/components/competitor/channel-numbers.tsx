import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { DetailSection } from '@/pages/youtube/components/competitor/detail-section'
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
    { label: 'Vídeos no canal', value: competitor.videosReported, missingReason: 'O canal não informa o total.' },
    { label: 'Vídeos lidos', value: competitor.videosListed, missingReason: notListed },
    { label: 'Mediana de visualizações', value: competitor.medianViews, missingReason: notListed },
    { label: 'Visualizações do maior vídeo', value: competitor.maxViews, missingReason: notListed },
    { label: 'Últimos 30 dias', value: competitor.videosLast30Days, missingReason: notListed },
    { label: 'Últimos 90 dias', value: competitor.videosLast90Days, missingReason: notListed },
    { label: 'Últimos 365 dias', value: competitor.videosLast365Days, missingReason: notListed },
    { label: 'Duração mediana', value: competitor.medianDurationSeconds, missingReason: notListed, format: formatDuration },
  ]
}

export function ChannelNumbers({ competitor }: { competitor: YoutubeCompetitor }) {
  const { channelUrl, videosListed, videosReported } = competitor
  const isPartial = videosListed !== null && videosReported !== null && videosListed < videosReported
  const isSmallShare = isPartial && videosListed < videosReported * REPRESENTATIVE_SHARE

  if (channelUrl === null) {
    return (
      <DetailSection position={1} title="Números do canal" note="concorrente sem canal">
        <p className="border-t border-line px-4 py-3 text-[13px] text-ink-2">
          {competitor.name} não tem canal no YouTube na configuração desta pesquisa, por isso não há números do canal.
        </p>
      </DetailSection>
    )
  }

  return (
    <DetailSection position={1} title="Números do canal" note="canal oficial · o que a coleta leu · os prazos contam os vídeos lidos publicados neles">
      <dl className="grid grid-cols-3 gap-x-4 gap-y-3 border-t border-line px-4 py-3 xl:grid-cols-5">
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
        <p>
          {videosListed === null
            ? 'Canal não coletado: a coleta não leu os vídeos deste canal.'
            : 'A coleta leu só a aba de vídeos, sem Shorts nem transmissões ao vivo. As datas são aproximadas.'}
        </p>
      </div>
    </DetailSection>
  )
}
