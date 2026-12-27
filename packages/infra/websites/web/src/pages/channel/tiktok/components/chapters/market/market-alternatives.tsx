import type { TiktokAlternative } from '@/api/models/tiktok-round-data'
import { OpenTable } from '@/pages/channel/tiktok/components/shared/open-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'O que se usa', width: 170 },
  { label: 'O que faz' },
  { label: 'Plano', width: 180 },
  { label: 'Português', width: 140 },
  { label: 'Limite', width: 170 },
]

export function MarketAlternatives({ alternatives }: { alternatives: TiktokAlternative[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  return (
    <OpenTable
      label="Alternativas"
      columns={COLUMNS}
      rows={alternatives.map((alternative, position) => ({
        id: `${alternative.name}:${position}`,
        label: alternative.name,
        cells: [
          alternative.name,
          alternative.feature,
          alternative.plan,
          alternative.portuguese,
          alternative.limit,
        ],
        evidences: alternative.evidences,
      }))}
      emptyText={absence}
    />
  )
}
