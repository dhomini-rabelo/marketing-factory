import { useState } from 'react'
import type { SearchSnapshotSummary } from '@/api/models/search-snapshot'
import { cn } from '@/layout/utils/styles'
import { useSnapshotId, LATEST_SNAPSHOT_ID } from '@/pages/search-performance/hooks/use-snapshot-id'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'

type SnapshotPickerProps = {
  snapshots: SearchSnapshotSummary[]
  selectedId: string
}

function describePeriod(snapshot: SearchSnapshotSummary): string {
  return `${formatCalendarDate(snapshot.periodStart)} a ${formatCalendarDate(snapshot.periodEnd)}`
}

export function SnapshotPicker({ snapshots, selectedId }: SnapshotPickerProps) {
  const { actions } = useSnapshotId()
  const [isOpen, setIsOpen] = useState(false)
  const selected = snapshots.find(
    (snapshot) => snapshot.id === selectedId || (selectedId === LATEST_SNAPSHOT_ID && snapshot.isLatest),
  )

  function handleSelect(snapshotId: string) {
    actions.selectSnapshot(snapshotId)
    setIsOpen(false)
  }

  if (!selected) return null

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex min-w-[270px] items-center gap-3 rounded-2 bg-card px-3 py-1.5 text-left shadow-1"
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="flex flex-col">
          <small className="text-xs text-ink-2">
            Coleta {formatCalendarDate(selected.collectedAt)}
            {selected.isLatest && ' · mais recente'}
          </small>
          <b>{describePeriod(selected)}</b>
        </span>
      </button>
      {isOpen && (
        <ul role="listbox" aria-label="Retratos gravados" className="absolute z-10 mt-1 w-full rounded-2 bg-card p-1 shadow-2">
          {snapshots.map((snapshot) => (
            <li
              key={snapshot.id}
              role="option"
              aria-selected={snapshot.id === selected.id}
              tabIndex={0}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-1 px-2 py-1.5 text-sm hover:bg-hover',
                snapshot.id === selected.id && 'bg-brand-soft',
              )}
              onClick={() => handleSelect(snapshot.id)}
              onKeyDown={(event) => event.key === 'Enter' && handleSelect(snapshot.id)}
            >
              <span className="flex-1">{`Coleta ${formatCalendarDate(snapshot.collectedAt)} · ${describePeriod(snapshot)}`}</span>
              {snapshot.isLatest && <span className="text-xs text-ink-3">mais recente</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
