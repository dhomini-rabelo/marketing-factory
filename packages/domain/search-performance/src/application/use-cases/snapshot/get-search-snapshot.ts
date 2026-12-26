import { UseCase, createID } from '@domain/base'
import type { SearchPerformanceRepos } from '@domain/search-performance/application/types/repositories'
import {
  SearchSnapshotWarning,
  checkSearchSnapshot,
} from '@domain/search-performance/application/use-cases/snapshot/check-search-snapshot'
import { resolveSearchSnapshot } from '@domain/search-performance/application/use-cases/snapshot/resolve-search-snapshot'
import {
  SearchPageRow,
  SearchQueryRow,
  SearchSnapshot,
  selectNearTopTen,
} from '@domain/search-performance/enterprise/entities/search-snapshot'

interface Payload {
  projectId: string
  snapshotId: string
}

type Response = {
  snapshot: SearchSnapshot
  nearTopTen: { queries: SearchQueryRow[]; pages: SearchPageRow[] }
  warnings: SearchSnapshotWarning[]
}

export class GetSearchSnapshotUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<SearchPerformanceRepos, 'project' | 'searchSnapshot'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const snapshot = await resolveSearchSnapshot(this.repos, {
      projectId,
      snapshotId: payload.snapshotId,
    })

    const headers = await this.repos.searchSnapshot.listSnapshotHeaders(projectId)
    const snapshotPosition = headers.findIndex((header) => header.id.isEqual(snapshot.id))
    const previous = headers[snapshotPosition + 1]

    return {
      snapshot,
      nearTopTen: {
        queries: selectNearTopTen(snapshot.props.queries, (row) => row.query),
        pages: selectNearTopTen(snapshot.props.pages, (row) => row.page),
      },
      warnings: checkSearchSnapshot(snapshot, previous?.property ?? null),
    }
  }
}
