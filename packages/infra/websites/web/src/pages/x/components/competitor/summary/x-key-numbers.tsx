import type { XCompetitor } from '@/api/models/x'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useIsPreviousXCountApproximate } from '@/pages/x/hooks/use-is-previous-x-count-approximate'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { formatXRecentPeriod } from '@/pages/x/utils/x-recent-period'

type XKeyNumbersProps = {
  competitor: XCompetitor
}

const NUMBERS = [
  { path: 'followers', label: 'Seguidores' },
  { path: 'postsPerWeek', label: 'Posts por semana' },
  { path: 'medianInteractions', label: 'Mediana de interações' },
  { path: 'medianViews', label: 'Mediana de views' },
  { path: 'medianBookmarks', label: 'Mediana de salvos' },
]

export function XKeyNumbers({ competitor }: XKeyNumbersProps) {
  const isPreviousApproximate = useIsPreviousXCountApproximate(competitor.name)
  const { countsApproximate } = competitor.profile
  const period = formatXRecentPeriod(competitor)

  return (
    <dl className="grid grid-cols-2 gap-2 md:grid-cols-5">
      {NUMBERS.map(({ path, label }) => (
        <div key={path} className="rounded-2 bg-card px-3 py-2 shadow-1">
          <dt className="text-xs text-ink-2">{label}</dt>
          <dd className="font-bold">
            <XIndicatorValue
              indicatorKey={buildXCompetitorKey(competitor.name, path)}
              isApproximate={path === 'followers' && countsApproximate}
              isChangeApproximate={
                path === 'followers' && (countsApproximate || isPreviousApproximate)
              }
              showChange
            />
          </dd>
          {path === 'postsPerWeek' && period && <dd className="text-xs text-ink-3">{period}</dd>}
        </div>
      ))}
    </dl>
  )
}
