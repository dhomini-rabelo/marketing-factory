import type { TiktokAlternative } from '@/api/models/tiktok-round-data'
import { OpenTable } from '@/pages/channel/tiktok/components/shared/open-table'

const COLUMNS = [
  { label: 'O que se usa', width: 170 },
  { label: 'O que faz' },
  { label: 'Plano', width: 180 },
  { label: 'Português', width: 140 },
  { label: 'Limite', width: 170 },
]

export function MarketAlternatives({ alternatives }: { alternatives: TiktokAlternative[] }) {
  return (
    <OpenTable
      label="Alternativas"
      columns={COLUMNS}
      rows={alternatives.map((alternative) => ({
        id: alternative.name,
        cells: [
          alternative.name,
          alternative.feature,
          alternative.plan,
          alternative.portuguese,
          alternative.limit,
        ],
        evidences: alternative.evidences,
      }))}
      emptyText="não achado nas páginas abertas"
    />
  )
}
