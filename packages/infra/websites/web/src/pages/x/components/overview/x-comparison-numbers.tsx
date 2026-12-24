import type { XCompetitor } from '@/api/models/x'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XComparisonCell } from '@/pages/x/components/overview/x-comparison-cell'
import { XComparisonFollowers } from '@/pages/x/components/overview/x-comparison-followers'
import { XComparisonMetric } from '@/pages/x/components/overview/x-comparison-metric'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  findBestOpening,
  findBestYearPostUrl,
  findMainComplaintTopic,
} from '@/pages/x/utils/x-comparison'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { X_OPENING_LABELS } from '@/pages/x/utils/x-labels'

type XComparisonNumbersProps = {
  competitor: XCompetitor
}

export function XComparisonNumbers({ competitor }: XComparisonNumbersProps) {
  const { indicators } = useXRound()
  const { name, posts, signals, stages, limits } = competitor
  const opening = findBestOpening(indicators?.indicators ?? [], name)
  const topic = findMainComplaintTopic(signals)
  const bestPostUrl = findBestYearPostUrl({
    competitorName: name,
    postIndicators: indicators?.posts ?? [],
    posts,
  })

  return (
    <>
      <XComparisonCell label="Seguidores">
        <XComparisonFollowers competitor={competitor} />
      </XComparisonCell>
      <XComparisonCell label="Posts/semana">
        <XComparisonMetric indicatorKey={buildXCompetitorKey(name, 'postsPerWeek')} />
      </XComparisonCell>
      <XComparisonCell label="Mediana de interações">
        <XComparisonMetric indicatorKey={buildXCompetitorKey(name, 'medianInteractions')} />
      </XComparisonCell>
      <XComparisonCell label="Mediana de views">
        <XComparisonMetric indicatorKey={buildXCompetitorKey(name, 'medianViews')} />
      </XComparisonCell>
      <XComparisonCell label="Abertura que mais rende">
        {opening ? (
          <>
            {X_OPENING_LABELS[opening.opening]},{' '}
            <XIndicatorValue indicatorKey={opening.indicatorKey} />
          </>
        ) : (
          <span className="text-ink-2">não calculado</span>
        )}
      </XComparisonCell>
      <XComparisonCell label="Queixa ou dúvida principal">
        {topic ?? <XReason field="signals" stage={stages.conversations} limits={limits} />}
      </XComparisonCell>
      <XComparisonCell label="Melhor post em 12 meses">
        <XIndicatorValue indicatorKey={buildXCompetitorKey(name, 'year/topInteractions')} />
        {bestPostUrl && (
          <p className="text-xs">
            <XExternalLink href={bestPostUrl}>Abrir no X</XExternalLink>
          </p>
        )}
      </XComparisonCell>
    </>
  )
}
