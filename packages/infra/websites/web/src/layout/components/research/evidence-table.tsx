import type { ReactNode } from 'react'
import type { ResearchEvidence } from '@/api/models/research'
import { DataTable } from '@/layout/components/research/data-table'
import { EvidenceList } from '@/layout/components/research/evidence-list'
import { ExpandableRow } from '@/layout/components/research/expandable-row'
import { ShowMoreButton } from '@/layout/components/research/show-more-button'
import { useCappedItems } from '@/layout/hooks/use-capped-items'
import { NOT_FOUND_TEXT } from '@/layout/utils/research/research-labels'

export type EvidenceRow = { id: string; cells: ReactNode[]; evidences: ResearchEvidence[] }

type EvidenceTableProps = {
  label: string
  columns: string[]
  rows: EvidenceRow[]
}

export function EvidenceTable({ label, columns, rows }: EvidenceTableProps) {
  const { state, actions } = useCappedItems(rows)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      {rows.length === 0 ? (
        <p className="text-[12.5px] font-semibold text-attention">
          {label}: {NOT_FOUND_TEXT}
        </p>
      ) : (
        <DataTable label={label} columns={[...columns, 'Fonte']} hasActionColumn>
          {state.visibleItems.map((row) => (
            <ExpandableRow key={row.id} cells={row.cells}>
              <EvidenceList evidences={row.evidences} />
            </ExpandableRow>
          ))}
        </DataTable>
      )}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
