import { CardPill } from '@/layout/components/research/card-pill'
import { CrossReadingDetail } from '@/layout/components/research/cross-reading-detail'
import { DataTable } from '@/layout/components/research/data-table'
import { ExpandableRow } from '@/layout/components/research/expandable-row'
import { ShowMoreButton } from '@/layout/components/research/show-more-button'
import { useCappedItems } from '@/layout/hooks/use-capped-items'
import type { CrossReadingRow } from '@/layout/utils/research/cross-reading'
import type { ResearchMarket } from '@/layout/utils/research/research-scope'

type CrossReadingMarketProps = {
  market: ResearchMarket
  rows: CrossReadingRow[]
}

export function CrossReadingMarket({ market, rows }: CrossReadingMarketProps) {
  const { state, actions } = useCappedItems(rows)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <h4>
        <CardPill>{market.label}</CardPill>
      </h4>
      {rows.length === 0 ? (
        <p className="text-[13px] text-ink-3">{market.label}: nenhuma leitura cruzada na pesquisa.</p>
      ) : (
        <DataTable
          label={`Leitura cruzada ${market.label}`}
          columns={['Dor', ...rows[0].claims.map(({ title }) => title), 'Fonte']}
          hasActionColumn
        >
          {state.visibleItems.map((row) => (
            <ExpandableRow key={row.id} cells={[row.pain, ...row.claims.map(({ claim }) => claim.text)]}>
              <CrossReadingDetail row={row} />
            </ExpandableRow>
          ))}
        </DataTable>
      )}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
