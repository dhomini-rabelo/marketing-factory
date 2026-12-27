import type { XCompetitor } from '@/api/models/x'
import { ExpandableRow } from '@/layout/components/research/expandable-row'
import { XComparisonDetail } from '@/pages/x/components/overview/x-comparison-detail'
import { XComparisonMentions } from '@/pages/x/components/overview/x-comparison-mentions'
import { XComparisonMetric } from '@/pages/x/components/overview/x-comparison-metric'
import { XComparisonPeople } from '@/pages/x/components/overview/x-comparison-people'
import { XComparisonReply } from '@/pages/x/components/overview/x-comparison-reply'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { describeXAccountGap } from '@/pages/x/utils/x-account-gap'
import { describeXMainComplaint } from '@/pages/x/utils/x-comparison'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { formatXRecentPeriod } from '@/pages/x/utils/x-recent-period'

const STACKED_LABELS = [
  null,
  'Posts por semana',
  'Pessoas ativas',
  'Menções',
  'Principal queixa',
  'Resposta pública',
]

type XComparisonRowProps = {
  competitor: XCompetitor
}

export function XComparisonRow({ competitor }: XComparisonRowProps) {
  const { indicators } = useXRound()
  const accountGap = describeXAccountGap(competitor)
  const complaint = describeXMainComplaint(competitor, indicators)

  return (
    <ExpandableRow
      actionLabel="abrir"
      stackedLabels={STACKED_LABELS}
      cells={[
        competitor.name,
        accountGap ? (
          <span className="text-ink-2">{accountGap}</span>
        ) : (
          <XComparisonMetric
            indicatorKey={buildXCompetitorKey(competitor.name, 'postsPerWeek')}
            period={formatXRecentPeriod(competitor)}
          />
        ),
        <XComparisonPeople competitor={competitor} />,
        <XComparisonMentions competitor={competitor} />,
        <span className={complaint.isTopic ? undefined : 'text-ink-2'}>{complaint.text}</span>,
        <XComparisonReply competitor={competitor} />,
      ]}
    >
      <XComparisonDetail competitor={competitor} />
    </ExpandableRow>
  )
}
