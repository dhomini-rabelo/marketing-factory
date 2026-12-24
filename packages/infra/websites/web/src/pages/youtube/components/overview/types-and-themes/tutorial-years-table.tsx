import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { formatCount } from '@/pages/seo/utils/format-count'
import type { TutorialPeriod, TutorialStats } from '@/pages/youtube/utils/tutorials-by-year'

export function TutorialYearsTable({ periods }: { periods: TutorialPeriod[] }) {
  return (
    <table aria-label="Tutoriais por ano de publicação" className="w-full border-collapse text-left text-[13px]">
      <thead>
        <tr className="bg-bg text-[11.5px] text-ink-3">
          <th className="px-4 py-1.5 font-semibold">Tutoriais publicados</th>
          <th className="w-[34%] px-2 py-1.5 text-right font-semibold">Mediana em português</th>
          <th className="w-[34%] px-4 py-1.5 text-right font-semibold">Mediana em inglês</th>
        </tr>
      </thead>
      <tbody>
        {periods.map((period) => (
          <tr key={period.label} className="border-t border-line">
            <th scope="row" className="px-4 py-1.5 font-bold">{period.label}</th>
            <td className="px-2 py-1.5 text-right">
              <MedianViews stats={period.portuguese} />
            </td>
            <td className="px-4 py-1.5 text-right">
              <MedianViews stats={period.english} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function MedianViews({ stats }: { stats: TutorialStats }) {
  if (stats.medianViews === null) return <NotMeasured reason="Nenhum tutorial neste período" />

  return (
    <>
      <b className="tabular-nums">{formatNumber(stats.medianViews)}</b>
      <span className="ml-1.5 text-[11.5px] text-ink-3">{formatCount(stats.videos, 'vídeo', 'vídeos')}</span>
    </>
  )
}
