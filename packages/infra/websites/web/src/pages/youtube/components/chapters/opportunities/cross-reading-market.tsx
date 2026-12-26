import type { OpportunitiesChapter, StudyMarket } from '@/api/models/youtube-research-chapters'
import { CrossReadingDetail } from '@/pages/youtube/components/chapters/opportunities/cross-reading-detail'
import { CardPill } from '@/pages/youtube/components/study/card-pill'
import { DataTable } from '@/pages/youtube/components/study/data-table'
import { ExpandableRow } from '@/pages/youtube/components/study/expandable-row'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'
import { MARKET_LABELS } from '@/pages/youtube/utils/study-labels'

const COLUMNS = ['Dor', 'Cliente diz', 'Quem promete', 'Quem é criticado', 'Conteúdo', 'Fonte']

type CrossReadingMarketProps = {
  market: StudyMarket
  rows: OpportunitiesChapter['crossReading']
}

export function CrossReadingMarket({ market, rows }: CrossReadingMarketProps) {
  const { state, actions } = useCappedItems(rows)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <h4>
        <CardPill>{MARKET_LABELS[market]}</CardPill>
      </h4>
      {rows.length === 0 ? (
        <p className="text-[13px] text-ink-3">{MARKET_LABELS[market]}: nenhuma leitura cruzada na pesquisa.</p>
      ) : (
        <DataTable label={`Leitura cruzada ${MARKET_LABELS[market]}`} columns={COLUMNS} hasActionColumn>
          {state.visibleItems.map((row) => (
            <ExpandableRow
              key={row.id}
              cells={[row.pain, row.customers.text, row.promisedBy.text, row.criticized.text, row.content.text]}
            >
              <CrossReadingDetail row={row} />
            </ExpandableRow>
          ))}
        </DataTable>
      )}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
