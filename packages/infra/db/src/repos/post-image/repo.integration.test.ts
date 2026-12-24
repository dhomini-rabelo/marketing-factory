import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID, ID } from '@domain/base'
import { PostImage, Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqlitePostImageRepository } from '@infra/db/repos/post-image/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

function buildImage(projectId: ID, overrides: Partial<PostImage> = {}): PostImage {
  return {
    projectId,
    date: '2026-12-10',
    title: 'Como fazer ata',
    slot: 1,
    mime: 'image/png',
    data: new Uint8Array([0, 255, 1, 254, 0]),
    updatedAt: new Date('2026-12-10T10:00:00.000Z'),
    ...overrides,
  }
}

async function createProject(temp: TempDatabase, name: string): Promise<ID> {
  const project = Project.create({
    name,
    platform: ProjectPlatform.WEB,
    phase: ProjectPhase.NO_CUSTOMERS,
    description: `${name} project`,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  await new SqliteProjectRepository(temp.database).create(project)
  return project.id
}

describe('SqlitePostImageRepository', () => {
  let temp: TempDatabase
  let repository: SqlitePostImageRepository
  let projectId: ID

  beforeEach(async () => {
    temp = createTempDatabase()
    repository = new SqlitePostImageRepository(temp.database)
    projectId = await createProject(temp, 'Acme')
  })

  afterEach(() => {
    temp.dispose()
  })

  it('saves and reads back the exact bytes, the mime and the time', async () => {
    const image = buildImage(projectId, { title: "Ata ' de reunião" })

    await repository.save(image)
    const found = await repository.getOrThrow(image)

    expect(found).toEqual(image)
  })

  it('replaces the file of the same project, date, title and slot, and keeps the other slots', async () => {
    await repository.save(buildImage(projectId, { slot: 1 }))
    await repository.save(buildImage(projectId, { slot: 2, data: new Uint8Array([2]) }))

    await repository.save(buildImage(projectId, { slot: 1, mime: 'image/webp', data: new Uint8Array([9, 9]) }))
    const summaries = await repository.listByProject(projectId)

    expect(summaries).toEqual([
      { projectId, date: '2026-12-10', title: 'Como fazer ata', slot: 1, mime: 'image/webp', size: 2 },
      { projectId, date: '2026-12-10', title: 'Como fazer ata', slot: 2, mime: 'image/png', size: 1 },
    ])
  })

  it('lists only the images of the project, ordered by date, title and slot', async () => {
    const other = await createProject(temp, 'Other')
    await repository.save(buildImage(projectId, { date: '2026-12-15', slot: 1 }))
    await repository.save(buildImage(projectId, { date: '2026-12-10', slot: 3 }))
    await repository.save(buildImage(projectId, { date: '2026-12-10', slot: 2 }))
    await repository.save(buildImage(other, { date: '2026-12-01' }))

    const summaries = await repository.listByProject(projectId)

    expect(summaries.map((item) => `${item.date}#${item.slot}`)).toEqual([
      '2026-12-10#2',
      '2026-12-10#3',
      '2026-12-15#1',
    ])
  })

  it('refuses a missing image with IMAGE_NOT_FOUND, also from another project', async () => {
    const other = await createProject(temp, 'Other')
    await repository.save(buildImage(projectId))

    await expect(repository.getOrThrow({ ...buildImage(projectId), slot: 2 })).rejects.toMatchObject({
      response: { code: 'IMAGE_NOT_FOUND' },
    })
    await expect(repository.getOrThrow(buildImage(other))).rejects.toMatchObject({
      response: { code: 'IMAGE_NOT_FOUND' },
    })
  })

  it('keeps the images after the database is reopened', async () => {
    const image = buildImage(projectId)
    await repository.save(image)

    const reopened = new SqlitePostImageRepository(temp.reopen())

    await expect(reopened.getOrThrow(image)).resolves.toEqual(image)
  })

  it('refuses an image of a project that does not exist', async () => {
    await expect(repository.save(buildImage(createID()))).rejects.toThrow()
  })
})
