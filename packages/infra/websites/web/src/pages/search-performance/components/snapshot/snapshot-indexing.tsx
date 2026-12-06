import type { SearchSnapshot } from '@/api/models/search-snapshot'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'

type SnapshotIndexingProps = {
  indexing: SearchSnapshot['indexing']
}

const REASON_COLORS = ['#a35a00', '#ff6a1a', '#c9a227', '#6b6c70']
const PERCENT = 100

export function SnapshotIndexing({ indexing }: SnapshotIndexingProps) {
  if (!indexing) {
    return (
      <section aria-label="Indexação" className="text-[13px]">
        <b className="text-xs font-semibold text-ink-3">Indexação</b>
        <p className="mt-1 text-ink-2">Indexação não informada</p>
      </section>
    )
  }

  const total = Math.max(indexing.indexed + indexing.notIndexed, 1)

  return (
    <section aria-label="Indexação" className="text-[13px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <b className="text-xs font-semibold text-ink-3">Indexação</b>
        <span className="flex gap-2 text-ink-2">
          <b className="tabular-nums text-support">{`Indexadas ${formatNumber(indexing.indexed)}`}</b>
          <b className="tabular-nums text-attention">{`Não indexadas ${formatNumber(indexing.notIndexed)}`}</b>
        </span>
      </div>
      <div className="mt-1.5 flex h-3 overflow-hidden rounded-1 bg-line">
        <i className="block h-full bg-support" style={{ width: `${(indexing.indexed / total) * PERCENT}%` }} />
        {indexing.reasons.map((reason, index) => (
          <i
            key={reason.reason}
            title={`${reason.reason}: ${reason.pages}`}
            className="block h-full"
            style={{
              width: `${(reason.pages / total) * PERCENT}%`,
              backgroundColor: REASON_COLORS[index % REASON_COLORS.length],
            }}
          />
        ))}
      </div>
      <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-ink-2">
        {indexing.reasons.map((reason, index) => (
          <li key={reason.reason} className="flex items-center gap-1.5">
            <i className="block size-2 rounded-full" style={{ backgroundColor: REASON_COLORS[index % REASON_COLORS.length] }} />
            {`${reason.reason} — ${reason.pages} páginas`}
          </li>
        ))}
      </ul>
    </section>
  )
}
