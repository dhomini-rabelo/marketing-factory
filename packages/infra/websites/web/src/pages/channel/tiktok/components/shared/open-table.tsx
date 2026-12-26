import { DataTable, type Column } from '@/pages/channel/tiktok/components/data-table'
import { OpenTableRow, type OpenRow } from '@/pages/channel/tiktok/components/shared/open-table-row'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'

export type { OpenRow }

type OpenTableProps = {
  label: string
  columns: Column[]
  rows: OpenRow[]
  emptyText: string
}

export function OpenTable({ label, columns, rows, emptyText }: OpenTableProps) {
  const { state, actions } = useCappedItems(rows)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <DataTable label={label} columns={[...columns, { label: 'Fonte', width: 90 }]}>
        {state.visibleItems.map((row) => (
          <OpenTableRow key={row.id} row={row} />
        ))}
      </DataTable>
      {rows.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{emptyText}</p>}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
