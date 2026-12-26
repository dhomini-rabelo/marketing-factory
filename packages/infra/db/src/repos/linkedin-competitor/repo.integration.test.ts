import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID, createID } from '@domain/base'
import {
  LinkedinCompetitorData,
  LinkedinCompetitorPayload,
  LinkedinNewsletter,
  LinkedinPeople,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteLinkedinCompetitorRepository } from '@infra/db/repos/linkedin-competitor/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

const ANSWER = { text: 'Carrosséis dominam', kind: 'fact' as const, url: 'https://example.test/post' }

const PEOPLE: LinkedinPeople = {
  sample: { postsRead: 3, commentsRead: 40, reactionsListRead: false },
  audience: {
    basis: 'commenters',
    roles: [{ label: 'Product Manager', count: 7 }],
    sectors: [],
    note: 'Amostra pequena',
  },
  commenters: { byRole: [{ role: 'CEO', seniority: 'c-level', comments: 4 }], unknownRole: 2 },
  representatives: [
    {
      name: 'Ana Souza',
      title: 'Head de Produto',
      seniority: 'director',
      profileUrl: null,
      engagement: [{ postUrl: 'https://example.test/post', kind: 'comment' }],
      postsStatus: 'not_visible',
      posts: [],
      reading: null,
    },
  ],
}

const NEWSLETTER: LinkedinNewsletter = {
  status: 'has',
  items: [
    {
      name: 'Radar Alfa',
      url: null,
      frequency: 'semanal',
      subscribers: null,
      editions: [{ title: 'Edição ção 1', publishedAt: '2026-11-30', url: null }],
      reading: ANSWER,
    },
  ],
  note: null,
}

function buildPayload(overrides: Partial<LinkedinCompetitorPayload> = {}): LinkedinCompetitorPayload {
  return {
    schema: 'linkedin-competitor/1',
    collectedAt: '2026-12-06T15:20:00-03:00',
    competitor: 'Alfa',
    pageUrl: 'https://www.linkedin.com/company/alfa/',
    followers: 18400,
    status: 'complete',
    limits: { notes: ['Aba Posts lida logado'], windowDays: 90 },
    posts: [
      {
        publishedAt: '2026-12-02',
        format: 'carousel',
        text: 'Texto com acento: ação',
        textTruncated: false,
        links: [],
        hashtags: ['#produto'],
        reactions: null,
        comments: 31,
        reposts: 22,
        author: 'Alfa',
        isRepost: false,
        isPinned: false,
        url: 'https://www.linkedin.com/feed/update/urn:li:activity:1/',
      },
    ],
    reading: {
      format: ANSWER,
      topics: ANSWER,
      frequency: ANSWER,
      tone: ANSWER,
      cta: ANSWER,
      topPost: ANSWER,
    },
    ...overrides,
  }
}

describe('SqliteLinkedinCompetitorRepository', () => {
  let temp: TempDatabase
  let repository: SqliteLinkedinCompetitorRepository
  let projectId: ID

  function buildData(
    name: string,
    overrides: { projectId?: ID; data?: LinkedinCompetitorPayload } = {},
  ): LinkedinCompetitorData {
    return LinkedinCompetitorData.create({
      projectId: overrides.projectId ?? projectId,
      name,
      normalizedName: name.toLowerCase(),
      data: overrides.data ?? buildPayload({ competitor: name }),
    })
  }

  async function createProject(): Promise<ID> {
    const project = Project.create({
      name: 'Acme',
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: 'Acme project',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temp.database).create(project)

    return project.id
  }

  beforeEach(async () => {
    temp = createTempDatabase()
    repository = new SqliteLinkedinCompetitorRepository(temp.database)
    projectId = await createProject()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('creates then replaces by project and normalized name, keeping a single row', async () => {
    const first = await repository.replaceForCompetitor(buildData('Alfa'))
    const newer = buildPayload({ followers: 20000, posts: [] })
    const second = await repository.replaceForCompetitor(buildData('Alfa', { data: newer }))

    const listed = await repository.listByProject(projectId)

    expect(first.wasCreated).toBe(true)
    expect(second.wasCreated).toBe(false)
    expect(second.data.id.isEqual(first.data.id)).toBe(true)
    expect(listed).toHaveLength(1)
    expect(listed[0].props.data).toEqual(newer)
  })

  it('does not mix the same competitor name across projects', async () => {
    const otherProjectId = await createProject()

    const inFirst = await repository.replaceForCompetitor(buildData('Alfa'))
    const inOther = await repository.replaceForCompetitor(
      buildData('Alfa', { projectId: otherProjectId, data: buildPayload({ followers: 5 }) }),
    )

    expect(inFirst.wasCreated).toBe(true)
    expect(inOther.wasCreated).toBe(true)
    expect((await repository.findByCompetitor(projectId, 'alfa'))?.props.data.followers).toBe(18400)
    expect((await repository.findByCompetitor(otherProjectId, 'alfa'))?.props.data.followers).toBe(5)
  })

  it('reads people and newsletter back identical, with nulls and accents', async () => {
    const payload = buildPayload({ people: PEOPLE, newsletter: NEWSLETTER })

    await repository.replaceForCompetitor(buildData('Alfa', { data: payload }))
    const found = await repository.findByCompetitor(projectId, 'alfa')

    expect(found?.props.data).toEqual(payload)
    expect(found?.props.name).toBe('Alfa')
  })

  it('derives the summary columns from the payload', async () => {
    await repository.replaceForCompetitor(
      buildData('Alfa', { data: buildPayload({ status: 'partial', followers: null }) }),
    )

    const row = temp.database
      .prepare('SELECT collected_at, status, followers, post_count FROM linkedin_competitors')
      .get()

    expect(row).toEqual({
      collected_at: '2026-12-06T15:20:00-03:00',
      status: 'partial',
      followers: null,
      post_count: 1,
    })
  })

  it('lists only the records of the project and returns null for an unknown competitor', async () => {
    const otherProjectId = await createProject()
    await repository.replaceForCompetitor(buildData('Beta'))
    await repository.replaceForCompetitor(buildData('Alfa'))
    await repository.replaceForCompetitor(buildData('Gama', { projectId: otherProjectId }))

    const listed = await repository.listByProject(projectId)

    expect(listed.map((item) => item.props.name)).toEqual(['Alfa', 'Beta'])
    expect(await repository.findByCompetitor(projectId, 'gama')).toBeNull()
    expect(await repository.listByProject(createID())).toEqual([])
  })

  it('opens an old database without the table and creates it', async () => {
    temp.database.exec('DROP TABLE linkedin_competitors')

    const reopened = new SqliteLinkedinCompetitorRepository(temp.reopen())
    const saved = await reopened.replaceForCompetitor(buildData('Alfa'))

    expect(saved.wasCreated).toBe(true)
    expect((await reopened.findByCompetitor(projectId, 'alfa'))?.props.data).toEqual(
      buildPayload({ competitor: 'Alfa' }),
    )
  })
})
