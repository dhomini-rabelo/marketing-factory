import type { SearchSnapshot, SearchSnapshotSummary } from '@/api/models/search-snapshot'
import { SnapshotPicker } from '@/pages/search-performance/components/snapshot/snapshot-picker'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'

type SnapshotHeaderProps = {
  snapshot: SearchSnapshot
  snapshots: SearchSnapshotSummary[]
}

export function SnapshotHeader({ snapshot, snapshots }: SnapshotHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <dl className="flex flex-wrap gap-x-4 gap-y-0.5 text-[13px] text-ink-2">
        <div className="flex gap-1">
          <dt>Propriedade</dt>
          <dd className="font-semibold text-ink">{snapshot.property}</dd>
        </div>
        <div className="flex gap-1">
          <dt>Coleta em</dt>
          <dd className="font-semibold text-ink">{formatCalendarDate(snapshot.collectedAt)}</dd>
        </div>
        <div className="flex gap-1">
          <dt>Período</dt>
          <dd className="font-semibold text-ink">
            {formatCalendarDate(snapshot.periodStart)} a {formatCalendarDate(snapshot.periodEnd)}
          </dd>
        </div>
      </dl>
      <SnapshotPicker snapshots={snapshots} selectedId={snapshot.id} />
    </div>
  )
}
