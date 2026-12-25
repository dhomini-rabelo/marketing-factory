import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID, ID } from '@domain/base'
import { CalendarPost, Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteCalendarPostRepository } from '@infra/db/repos/calendar-post/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

function buildPost(projectId: ID, overrides: Partial<CalendarPost> = {}): CalendarPost {
  return {
    projectId,
    date: '2026-12-10',
    title: 'Como fazer ata',
    content: '# Como fazer ata',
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

describe('SqliteCalendarPostRepository', () => {
  let temp: TempDatabase
  let repository: SqliteCalendarPostRepository
  let projectId: ID

  beforeEach(async () => {
    temp = createTempDatabase()
    repository = new SqliteCalendarPostRepository(temp.database)
    projectId = await createProject(temp, 'Acme')
  })

  afterEach(() => {
    temp.dispose()
  })

  it('saves and lists a post with accents, quotes and line breaks as data', async () => {
    const content = "---\ntitle: \"Ata ' de reunião\"\n---\n\n'); DROP TABLE calendar_posts;--\n| a | b |"
    const post = buildPost(projectId, { content })

    await repository.save(post)
    const posts = await repository.listByProject(projectId)

    expect(posts).toEqual([post])
  })

  it('replaces the content and the update time when the same project, date and title are saved again', async () => {
    await repository.save(buildPost(projectId, { content: 'first' }))
    const second = buildPost(projectId, { content: 'second', updatedAt: new Date('2026-12-11T10:00:00.000Z') })

    await repository.save(second)
    const posts = await repository.listByProject(projectId)

    expect(posts).toEqual([second])
  })

  it('keeps posts with another date or title apart', async () => {
    await repository.save(buildPost(projectId, { date: '2026-12-15', title: 'B' }))
    await repository.save(buildPost(projectId, { date: '2026-12-10', title: 'Z' }))
    await repository.save(buildPost(projectId, { date: '2026-12-10', title: 'A' }))

    const posts = await repository.listByProject(projectId)

    expect(posts.map((post) => `${post.date} ${post.title}`)).toEqual([
      '2026-12-10 A',
      '2026-12-10 Z',
      '2026-12-15 B',
    ])
  })

  it('lists only the posts of the asked project', async () => {
    const otherId = await createProject(temp, 'Other')
    await repository.save(buildPost(projectId))
    await repository.save(buildPost(otherId, { content: 'other' }))

    const posts = await repository.listByProject(otherId)

    expect(posts.map((post) => post.content)).toEqual(['other'])
  })

  it('returns an empty list for a project without posts', async () => {
    expect(await repository.listByProject(projectId)).toEqual([])
  })

  it('refuses a post for a project that does not exist', async () => {
    await expect(repository.save(buildPost(createID()))).rejects.toThrow()
  })
})
