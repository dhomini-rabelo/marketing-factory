import type { SearchSnapshotRepository } from '@domain/search-performance/application/repositories/search-snapshot'
import type { ProjectRepository } from '@domain/projects'

export type SearchPerformanceRepos = {
  project: ProjectRepository
  searchSnapshot: SearchSnapshotRepository
}
