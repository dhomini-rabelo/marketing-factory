import { useParams } from 'react-router'
import { useSearchSnapshotData } from '@/layout/hooks/api/use-search-snapshot-data'
import { useSearchSnapshotsData } from '@/layout/hooks/api/use-search-snapshots-data'
import { SnapshotContent } from '@/pages/search-performance/components/snapshot/snapshot-content'
import { SnapshotEmpty } from '@/pages/search-performance/components/snapshot/snapshot-empty'
import { SnapshotError } from '@/pages/search-performance/components/snapshot/snapshot-error'
import { SnapshotLoading } from '@/pages/search-performance/components/snapshot/snapshot-loading'
import { useSnapshotId } from '@/pages/search-performance/hooks/use-snapshot-id'

export function Snapshot() {
  const { projectId = '' } = useParams()
  const { state: snapshotIdState } = useSnapshotId()
  const snapshotsRequest = useSearchSnapshotsData(projectId)
  const snapshots = snapshotsRequest.state.data ?? []
  const hasSnapshots = snapshots.length > 0
  const snapshotRequest = useSearchSnapshotData({
    projectId,
    snapshotId: snapshotIdState.snapshotId,
    enabled: hasSnapshots,
  })
  const snapshot = snapshotRequest.state.data

  function handleRetry() {
    snapshotsRequest.actions.refetch()
    if (hasSnapshots) snapshotRequest.actions.refetch()
  }

  if (snapshotsRequest.state.isLoading || snapshotRequest.state.isLoading) return <SnapshotLoading />
  if (snapshotsRequest.state.isError || snapshotRequest.state.isError) return <SnapshotError onRetry={handleRetry} />
  if (!hasSnapshots) return <SnapshotEmpty />
  if (!snapshot) return null

  return <SnapshotContent snapshot={snapshot} snapshots={snapshots} projectId={projectId} />
}
