import { ID } from '@domain/base'
import { SearchSnapshotRepository } from '@domain/search-performance/application/repositories/search-snapshot'
import {
  SearchSnapshot,
  SearchSnapshotHeader,
} from '@domain/search-performance/enterprise/entities/search-snapshot'

export class InMemorySearchSnapshotRepository extends SearchSnapshotRepository {
  public snapshots: SearchSnapshot[] = []

  async createSnapshot(snapshot: SearchSnapshot): Promise<SearchSnapshot> {
    this.snapshots.push(snapshot)
    return snapshot
  }

  async findSnapshot(input: { projectId: ID; snapshotId?: ID }): Promise<SearchSnapshot | null> {
    const newestFirst = this.listNewestFirst(input.projectId)
    const { snapshotId } = input

    if (!snapshotId) {
      return newestFirst[0] ?? null
    }

    return newestFirst.find((snapshot) => snapshot.id.isEqual(snapshotId)) ?? null
  }

  async listSnapshotHeaders(projectId: ID): Promise<SearchSnapshotHeader[]> {
    return this.listNewestFirst(projectId).map((snapshot) => ({
      id: snapshot.id,
      property: snapshot.props.property,
      collectedAt: snapshot.props.collectedAt,
      periodStart: snapshot.props.periodStart,
      periodEnd: snapshot.props.periodEnd,
    }))
  }

  private listNewestFirst(projectId: ID): SearchSnapshot[] {
    return this.snapshots
      .filter((snapshot) => snapshot.props.projectId.isEqual(projectId))
      .reverse()
      .sort(
        (first, second) =>
          second.props.collectedAt.getTime() - first.props.collectedAt.getTime(),
      )
  }
}
