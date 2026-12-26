import type { ReactNode } from 'react'
import type { StudyEvidence } from '@/api/models/youtube-research-chapters'
import { DataTable } from '@/pages/youtube/components/study/data-table'
import { EvidenceList } from '@/pages/youtube/components/study/evidence-list'
import { ExpandableRow } from '@/pages/youtube/components/study/expandable-row'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'
import { NOT_FOUND_TEXT } from '@/pages/youtube/utils/study-labels'

export type EvidenceRow = { id: string; cells: ReactNode[]; evidences: StudyEvidence[] }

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
