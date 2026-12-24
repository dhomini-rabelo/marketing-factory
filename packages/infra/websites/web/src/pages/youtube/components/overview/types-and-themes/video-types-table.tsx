import type { YoutubeVideoTypeStats } from '@/api/models/youtube-research'
import { formatDecimal, formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import { formatCount } from '@/pages/seo/utils/format-count'
import { VIDEO_TYPE_LABELS } from '@/pages/youtube/utils/youtube-labels'

type VideoTypesTableProps = {
  label: string
  rows: YoutubeVideoTypeStats[]
}

export function VideoTypesTable({ label, rows }: VideoTypesTableProps) {
  const maxRecentMedian = Math.max(0, ...rows.map((row) => row.recentMedianViews ?? 0))

  return (
    <div className="overflow-x-auto">
      <table aria-label={label} className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="bg-bg text-[11.5px] text-ink-3">
            <th className="px-4 py-1.5 font-semibold">{label}</th>
            <th className="px-2 py-1.5 text-right font-semibold">Vídeos</th>
            <th className="px-2 py-1.5 text-right font-semibold">Mediana de visualizações</th>
            <th className="px-2 py-1.5 text-right font-semibold">De 2025 e 2026</th>
            <th className="w-[26%] px-2 py-1.5 font-semibold">Mediana dos recentes</th>
            <th className="px-4 py-1.5 text-right font-semibold">Recentes contra o normal do canal</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.type} className="border-t border-line">
              <th scope="row" className="px-4 py-1.5 font-bold">{VIDEO_TYPE_LABELS[row.type]}</th>
              <td className="px-2 py-1.5 text-right tabular-nums">{formatNumber(row.videos)}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{formatNumber(row.medianViews)}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{formatNumber(row.recentVideos)}</td>
              <td className="px-2 py-1.5">
                {row.recentMedianViews === null ? (
                  <NotMeasured reason="Nenhum vídeo de 2025 ou 2026 para medir" />
                ) : (
                  <ValueBar value={row.recentMedianViews} max={maxRecentMedian} label={formatNumber(row.recentMedianViews)} />
                )}
              </td>
              <td className="px-4 py-1.5 text-right whitespace-nowrap">
                {row.recentTimesChannelMedian === null ? (
                  <NotMeasured reason="Canais sem lista de vídeos coletada" />
                ) : (
                  <>
                    <b className="tabular-nums">{formatDecimal(row.recentTimesChannelMedian)} vezes</b>
                    <span className="ml-1.5 text-[11.5px] text-ink-3">
                      {formatCount(row.recentTimesSample, 'vídeo', 'vídeos')}
                    </span>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
