import { UseCase, createID } from '@domain/base'
import type { SearchPerformanceRepos } from '@domain/search-performance/application/types/repositories'
import { SearchSnapshotHeader } from '@domain/search-performance/enterprise/entities/search-snapshot'

interface Payload {
  projectId: string
}

type Response = { snapshots: SearchSnapshotHeader[] }

export class ListSearchSnapshotsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<SearchPerformanceRepos, 'project' | 'searchSnapshot'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    return { snapshots: await this.repos.searchSnapshot.listSnapshotHeaders(projectId) }
  }
}
