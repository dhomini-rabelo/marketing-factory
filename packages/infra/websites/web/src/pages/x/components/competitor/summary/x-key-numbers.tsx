import { type XCompetitor, XStage } from '@/api/models/x'
import { XIndicatorNote } from '@/api/models/x-indicators'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useIsPreviousXCountApproximate } from '@/pages/x/hooks/use-is-previous-x-count-approximate'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { X_CHANGE_NOTE } from '@/pages/x/utils/format-x-number'
import { explainXNotCalculated } from '@/pages/x/utils/x-missing-reason'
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

const LACKING_POSTS =
  'Faltam posts próprios para calcular (respostas, reposts e posts muito novos ficam de fora)'

export function XKeyNumbers({ competitor }: XKeyNumbersProps) {
  const isPreviousApproximate = useIsPreviousXCountApproximate(competitor.name)
  const { countsApproximate } = competitor.profile
  const period = formatXRecentPeriod(competitor)
  const { indicators } = useXRound()
  const hasUncalculatedMedian = NUMBERS.filter(({ path }) => path.startsWith('median')).some(
    ({ path }) => {
      const key = buildXCompetitorKey(competitor.name, path)
      const indicator = indicators?.indicators.find((item) => item.key === key)

      return indicator?.value === null && indicator.note === XIndicatorNote.NOT_CALCULATED
    },
  )

  return (
    <div className="grid gap-1.5">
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
      {hasUncalculatedMedian && (
        <p className="text-xs text-ink-3">
          Medianas não calculadas:{' '}
          {explainXNotCalculated(
            'recent',
            competitor.stages[XStage.RECENT],
            competitor.limits,
            LACKING_POSTS,
          )}
        </p>
      )}
      {indicators?.previousRoundId && <p className="text-xs text-ink-3">{X_CHANGE_NOTE}</p>}
    </div>
  )
}
