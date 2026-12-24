import type { SearchSnapshotWarning } from '@/api/models/search-snapshot'
import { describeWarning } from '@/pages/search-performance/utils/describe-warning'

type SnapshotWarningsProps = {
  warnings: SearchSnapshotWarning[]
}

export function SnapshotWarnings({ warnings }: SnapshotWarningsProps) {
  if (warnings.length === 0) return null

  return (
    <ul
      aria-label="Avisos do retrato"
      className="space-y-1 rounded-2 border-l-4 border-attention bg-card px-3.5 py-2.5 text-[13px] shadow-1"
    >
      {warnings.map((warning) => (
        <li key={`${warning.check}-${warning.list ?? ''}`}>{describeWarning(warning)}</li>
      ))}
    </ul>
  )
}
