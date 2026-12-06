import type { SearchSnapshot } from '@/api/models/search-snapshot'
import { formatDecimal, formatNumber, formatPercent } from '@/pages/search-performance/utils/format-snapshot-values'

type SnapshotTotalsProps = {
  totals: SearchSnapshot['totals']
}

const NEW_SITE_GUIDANCE =
  'Sem impressões neste período. Em site novo, o que importa primeiro são as páginas indexadas e as consultas distintas.'

export function SnapshotTotals({ totals }: SnapshotTotalsProps) {
  const cards = [
    { label: 'Cliques', value: formatNumber(totals.clicks) },
    { label: 'Impressões', value: formatNumber(totals.impressions) },
    { label: 'CTR', value: formatPercent(totals.ctr) },
    { label: 'Posição média', value: formatDecimal(totals.position) },
  ]

  return (
    <div className="grid gap-2">
      <dl aria-label="Totais do retrato" className="grid grid-cols-4 gap-3">
        {cards.map((card) => (
          <div key={card.label} className="grid gap-1 rounded-3 bg-card px-4 py-3.5 shadow-1">
            <dt className="text-[12.5px] font-semibold text-ink-3">{card.label}</dt>
            <dd className="font-brand text-[30px] font-extrabold leading-none tabular-nums">{card.value}</dd>
          </div>
        ))}
      </dl>
      {totals.impressions === 0 && <p className="text-[13px] text-ink-2">{NEW_SITE_GUIDANCE}</p>}
    </div>
  )
}
