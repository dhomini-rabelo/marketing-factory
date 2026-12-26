import { apiFetch } from '@/api/client'
import type { SearchSnapshot, SearchSnapshotSummary } from '@/api/models/search-snapshot'
import { API_ROUTES } from '@/api/routes'
import type { SearchSnapshotsResponse } from '@/api/types'

export async function listSearchSnapshots(projectId: string): Promise<SearchSnapshotSummary[]> {
  const response = await apiFetch<SearchSnapshotsResponse>(
    API_ROUTES.searchSnapshots.list(projectId),
  )
  return response.snapshots
}

export function getSearchSnapshot(projectId: string, snapshotId: string): Promise<SearchSnapshot> {
  return apiFetch<SearchSnapshot>(API_ROUTES.searchSnapshots.detail(projectId, snapshotId))
}
