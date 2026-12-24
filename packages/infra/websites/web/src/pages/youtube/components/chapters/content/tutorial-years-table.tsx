import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { formatCount } from '@/pages/seo/utils/format-count'
import { DataTable } from '@/pages/youtube/components/study/data-table'
import type { TutorialPeriod, TutorialStats } from '@/pages/youtube/utils/tutorials-by-year'

export function TutorialYearsTable({ periods }: { periods: TutorialPeriod[] }) {
  return (
    <DataTable
      label="Tutoriais por ano de publicação"
      columns={['Tutoriais publicados', 'Mediana em português', 'Mediana em inglês']}
    >
      {periods.map((period) => (
        <tr key={period.label} className="border-t border-line">
          <th scope="row" className="py-1.5 pr-2 font-bold">{period.label}</th>
          <td className="py-1.5 pr-2">
            <MedianViews stats={period.portuguese} />
          </td>
          <td className="py-1.5">
            <MedianViews stats={period.english} />
          </td>
        </tr>
      ))}
    </DataTable>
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
