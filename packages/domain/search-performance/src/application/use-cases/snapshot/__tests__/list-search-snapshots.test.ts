import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/search-performance/application/__tests__/factories/project'
import { makeSearchSnapshotInput } from '@domain/search-performance/application/__tests__/factories/search-snapshot'
import { InMemoryProjectRepository } from '@domain/search-performance/application/__tests__/repositories/project'
import { InMemorySearchSnapshotRepository } from '@domain/search-performance/application/__tests__/repositories/search-snapshot'
import { ListSearchSnapshotsUseCase } from '@domain/search-performance/application/use-cases/snapshot/list-search-snapshots'
import { SaveSearchSnapshotUseCase } from '@domain/search-performance/application/use-cases/snapshot/save-search-snapshot'
import { Project } from '@domain/projects'

describe('ListSearchSnapshotsUseCase', () => {
  let project: Project
  let saveSnapshot: SaveSearchSnapshotUseCase
  let sut: ListSearchSnapshotsUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    const snapshotRepository = new InMemorySearchSnapshotRepository()
    project = makeProject()
    projectRepository.items.push(project)
    const repos = { project: projectRepository, searchSnapshot: snapshotRepository }
    saveSnapshot = new SaveSearchSnapshotUseCase(repos)
    sut = new ListSearchSnapshotsUseCase(repos)
  })

  it('T09 lists the snapshots from the newest to the oldest with collection date and period', async () => {
    const save = (collectedAt: string, periodStart: string, periodEnd: string) =>
      saveSnapshot.execute({
        projectId: project.id.toValue(),
        ...makeSearchSnapshotInput({ collectedAt, periodStart, periodEnd }),
      })
    await save('2026-10-15', '2026-09-01', '2026-09-28')
    await save('2026-11-20', '2026-10-01', '2026-10-28')
    await save('2026-11-02', '2026-10-01', '2026-10-14')

    const { snapshots } = await sut.execute({ projectId: project.id.toValue() })

    expect(snapshots.map((header) => header.collectedAt)).toEqual([
      new Date('2026-11-20'),
      new Date('2026-11-02'),
      new Date('2026-10-15'),
    ])
    expect(snapshots[0].periodStart).toEqual(new Date('2026-10-01'))
    expect(snapshots[0].periodEnd).toEqual(new Date('2026-10-28'))
  })

  it('T09 returns an empty list for a project without snapshots', async () => {
    const { snapshots } = await sut.execute({ projectId: project.id.toValue() })

    expect(snapshots).toEqual([])
  })

  it('T09 fails with PROJECT_NOT_FOUND for an unknown project', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
