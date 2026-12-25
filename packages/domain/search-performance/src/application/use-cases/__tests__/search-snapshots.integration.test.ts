import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/search-performance/application/__tests__/factories/project'
import { makeSearchSnapshotInput } from '@domain/search-performance/application/__tests__/factories/search-snapshot'
import { InMemoryProjectRepository } from '@domain/search-performance/application/__tests__/repositories/project'
import { InMemorySearchSnapshotRepository } from '@domain/search-performance/application/__tests__/repositories/search-snapshot'
import { GetSearchSnapshotUseCase } from '@domain/search-performance/application/use-cases/snapshot/get-search-snapshot'
import { ListSearchSnapshotsUseCase } from '@domain/search-performance/application/use-cases/snapshot/list-search-snapshots'
import { SaveSearchSnapshotUseCase } from '@domain/search-performance/application/use-cases/snapshot/save-search-snapshot'
import { Project } from '@domain/projects'

describe('search snapshots flow', () => {
  let project: Project
  let saveSnapshot: SaveSearchSnapshotUseCase
  let getSnapshot: GetSearchSnapshotUseCase
  let listSnapshots: ListSearchSnapshotsUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    project = makeProject()
    projectRepository.items.push(project)
    const repos = { project: projectRepository, searchSnapshot: new InMemorySearchSnapshotRepository() }
    saveSnapshot = new SaveSearchSnapshotUseCase(repos)
    getSnapshot = new GetSearchSnapshotUseCase(repos)
    listSnapshots = new ListSearchSnapshotsUseCase(repos)
  })

  it('T10 keeps latest, by id and the list consistent as snapshots are saved', async () => {
    const projectId = project.id.toValue()
    const save = async (collectedAt: string) =>
      (await saveSnapshot.execute({ projectId, ...makeSearchSnapshotInput({
          collectedAt,
          periodStart: '2026-09-01',
          periodEnd: '2026-09-28',
        }) }))
        .snapshot

    const first = await save('2026-10-01')
    const second = await save('2026-11-01')

    expect((await getSnapshot.execute({ projectId, snapshotId: 'latest' })).snapshot.id).toEqual(
      second.id,
    )
    expect(
      (await getSnapshot.execute({ projectId, snapshotId: first.id.toValue() })).snapshot.id,
    ).toEqual(first.id)

    const third = await save('2026-11-01')

    expect((await getSnapshot.execute({ projectId, snapshotId: 'latest' })).snapshot.id).toEqual(
      third.id,
    )
    expect((await listSnapshots.execute({ projectId })).snapshots.map((header) => header.id)).toEqual(
      [third.id, second.id, first.id],
    )
  })
})
