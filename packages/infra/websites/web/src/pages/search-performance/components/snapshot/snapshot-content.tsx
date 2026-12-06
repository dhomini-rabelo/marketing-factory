import type { SearchSnapshot, SearchSnapshotSummary } from '@/api/models/search-snapshot'
import { NearTopTenList } from '@/pages/search-performance/components/snapshot/near-top-ten-list'
import { SnapshotHeader } from '@/pages/search-performance/components/snapshot/snapshot-header'
import { SnapshotIndexing } from '@/pages/search-performance/components/snapshot/snapshot-indexing'
import { SnapshotNewPrompt } from '@/pages/search-performance/components/snapshot/snapshot-new-prompt'
import { SnapshotReminder } from '@/pages/search-performance/components/snapshot/snapshot-reminder'
import { SnapshotTotals } from '@/pages/search-performance/components/snapshot/snapshot-totals'
import { SnapshotWarnings } from '@/pages/search-performance/components/snapshot/snapshot-warnings'

type SnapshotContentProps = {
  snapshot: SearchSnapshot
  snapshots: SearchSnapshotSummary[]
  projectId: string
}

export function SnapshotContent({ snapshot, snapshots, projectId }: SnapshotContentProps) {
  const latest = snapshots.find((summary) => summary.isLatest)

  return (
    <div className="mt-6 grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SnapshotHeader snapshot={snapshot} snapshots={snapshots} />
        {latest && <SnapshotReminder latest={latest} />}
      </div>
      <SnapshotWarnings warnings={snapshot.warnings} />
      <SnapshotTotals totals={snapshot.totals} />
      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-4">
        <div className="grid gap-4">
          <NearTopTenList kind="queries" rows={snapshot.nearTopTen.queries} totalRows={snapshot.queryCount} />
          <NearTopTenList kind="pages" rows={snapshot.nearTopTen.pages} totalRows={snapshot.pageCount} />
        </div>
        <aside aria-label="Indexação e novo retrato" className="sticky top-16 grid gap-3">
          <div className="rounded-3 bg-card p-4 shadow-1">
            <SnapshotIndexing indexing={snapshot.indexing} />
          </div>
          <SnapshotNewPrompt projectId={projectId} />
        </aside>
      </div>
    </div>
  )
}
