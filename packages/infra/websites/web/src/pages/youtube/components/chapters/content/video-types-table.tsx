import type { YoutubeVideoTypeStats } from '@/api/models/youtube-research'
import { formatDecimal, formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import { formatCount } from '@/pages/seo/utils/format-count'
import { DataTable } from '@/layout/components/research/data-table'
import { VIDEO_TYPE_LABELS } from '@/pages/youtube/utils/youtube-labels'

type VideoTypesTableProps = {
  label: string
  rows: YoutubeVideoTypeStats[]
  collectionYear: number
}

export function VideoTypesTable({ label, rows, collectionYear }: VideoTypesTableProps) {
  const previousYear = collectionYear - 1
  const columns = [
    'Vídeos',
    'Mediana de visualizações',
    `De ${previousYear} e ${collectionYear}`,
    'Mediana dos recentes',
    'Recentes contra o normal do canal',
  ]
  const maxRecentMedian = Math.max(0, ...rows.map((row) => row.recentMedianViews ?? 0))

  return (
    <DataTable label={label} columns={[label, ...columns]}>
      {rows.map((row) => (
        <tr key={row.type} className="border-t border-line align-top">
          <th scope="row" className="py-1.5 pr-2 font-bold">{VIDEO_TYPE_LABELS[row.type]}</th>
          <td className="py-1.5 pr-2 tabular-nums">{formatNumber(row.videos)}</td>
          <td className="py-1.5 pr-2 tabular-nums">{formatNumber(row.medianViews)}</td>
          <td className="py-1.5 pr-2 tabular-nums">{formatNumber(row.recentVideos)}</td>
          <td className="w-[24%] py-1.5 pr-5">
            {row.recentMedianViews === null ? (
              <NotMeasured reason={`Nenhum vídeo de ${previousYear} ou ${collectionYear} para medir`} />
            ) : (
              <ValueBar value={row.recentMedianViews} max={maxRecentMedian} label={formatNumber(row.recentMedianViews)} />
            )}
          </td>
          <td className="py-1.5">
            {row.recentTimesChannelMedian === null ? (
              <NotMeasured reason="Canais sem lista de vídeos coletada" />
            ) : (
              <>
                <b className="tabular-nums">{formatDecimal(row.recentTimesChannelMedian)} vezes</b>
                <span className="ml-1.5 text-[11.5px] text-ink-3">{formatCount(row.recentTimesSample, 'vídeo', 'vídeos')}</span>
              </>
            )}
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
