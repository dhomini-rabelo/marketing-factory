import { ID } from '@domain/base'
import {
  SearchSnapshot,
  SearchSnapshotHeader,
} from '@domain/search-performance/enterprise/entities/search-snapshot'

export abstract class SearchSnapshotRepository {
  abstract createSnapshot(snapshot: SearchSnapshot): Promise<SearchSnapshot>
  abstract findSnapshot(input: { projectId: ID; snapshotId?: ID }): Promise<SearchSnapshot | null>
  abstract listSnapshotHeaders(projectId: ID): Promise<SearchSnapshotHeader[]>
}
