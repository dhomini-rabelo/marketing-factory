import { UseCase, createID } from '@domain/base'
import type { SearchPerformanceRepos } from '@domain/search-performance/application/types/repositories'
import {
  SearchSnapshotWarning,
  checkSearchSnapshot,
} from '@domain/search-performance/application/use-cases/snapshot/check-search-snapshot'
import {
  SearchSnapshotInput,
  validateSearchSnapshotInput,
} from '@domain/search-performance/application/validation/search-snapshot'
import { SearchSnapshot } from '@domain/search-performance/enterprise/entities/search-snapshot'
import { getNow } from '@modules/utils'

type Payload = SearchSnapshotInput & { projectId: string }

type Response = { snapshot: SearchSnapshot; warnings: SearchSnapshotWarning[] }

export class SaveSearchSnapshotUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<SearchPerformanceRepos, 'project' | 'searchSnapshot'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    validateSearchSnapshotInput(payload)

    const [previous] = await this.repos.searchSnapshot.listSnapshotHeaders(projectId)

    const snapshot = await this.repos.searchSnapshot.createSnapshot(
      SearchSnapshot.create({
        projectId,
        property: payload.property,
        collectedAt: new Date(payload.collectedAt),
        periodStart: new Date(payload.periodStart),
        periodEnd: new Date(payload.periodEnd),
        totals: payload.totals,
        queries: payload.queries,
        pages: payload.pages,
        indexing: payload.indexing ?? null,
        createdAt: getNow(),
      }),
    )

    return { snapshot, warnings: checkSearchSnapshot(snapshot, previous?.property ?? null) }
  }
}
