import { DangerErrors, DomainError, ID, createID } from '@domain/base'
import type { SearchPerformanceRepos } from '@domain/search-performance/application/types/repositories'
import { SearchSnapshot } from '@domain/search-performance/enterprise/entities/search-snapshot'

export const LATEST_SEARCH_SNAPSHOT = 'latest'

export async function resolveSearchSnapshot(
  repos: Pick<SearchPerformanceRepos, 'searchSnapshot'>,
  input: { projectId: ID; snapshotId: string },
): Promise<SearchSnapshot> {
  const snapshotId =
    input.snapshotId === LATEST_SEARCH_SNAPSHOT ? undefined : createID(input.snapshotId)
  const snapshot = await repos.searchSnapshot.findSnapshot({
    projectId: input.projectId,
    snapshotId,
  })

  if (!snapshot) {
    throw new DomainError({
      code: 'SEARCH_SNAPSHOT_NOT_FOUND',
      errorType: DangerErrors.NOT_FOUND,
    })
  }

  return snapshot
}
