import { useSearchSnapshotData } from '@/layout/hooks/api/use-search-snapshot-data'
import { useSearchSnapshotsData } from '@/layout/hooks/api/use-search-snapshots-data'
import { useSnapshotId } from '@/pages/search-performance/hooks/use-snapshot-id'

export function useSelectedSnapshot(projectId: string) {
  const { state: snapshotIdState } = useSnapshotId()
  const snapshotsRequest = useSearchSnapshotsData(projectId)
  const snapshots = snapshotsRequest.state.data ?? []
  const hasSnapshots = snapshots.length > 0
  const snapshotRequest = useSearchSnapshotData({
    projectId,
    snapshotId: snapshotIdState.snapshotId,
    enabled: hasSnapshots,
  })

  function retry() {
    snapshotsRequest.actions.refetch()
    if (hasSnapshots) snapshotRequest.actions.refetch()
  }

  return {
    state: {
      snapshots,
      snapshot: snapshotRequest.state.data,
      isLoading: snapshotsRequest.state.isLoading || snapshotRequest.state.isLoading,
      isError: snapshotsRequest.state.isError || snapshotRequest.state.isError,
      isEmpty: !snapshotsRequest.state.isLoading && !hasSnapshots,
    },
    actions: { retry },
  }
}
