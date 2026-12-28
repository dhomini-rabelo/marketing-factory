import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { YoutubeResearch } from '@domain/competitor-analysis'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeYoutubeCollection } from '@domain/competitor-analysis/application/__tests__/factories/youtube-collection'
import { makeYoutubeResearchDocument } from '@domain/competitor-analysis/application/__tests__/factories/youtube-research'
import { SqliteCompetitorRepository, SqliteYoutubeResearchRepository } from '@infra/db'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type {
  ResearchMaterialHttp,
  ResearchMaterialListItemHttp,
} from '@infra/http/presenters/research-material-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const bakery = {
  name: 'Padaria do Bairro',
  platform: 'web',
  phase: 'no_customers',
  description: 'Padaria de bairro em Portugal',
}

type SaveBody = { created: number; updated: number }
type CountBody = { counts: { kind: string; count: number }[] }
type ListBody = { items: ResearchMaterialListItemHttp[]; total: number }

const commonFields = {
  title: 'Como fazer pão de fermentação lenta',
  link: 'https://www.youtube.com/watch?v=abc123',
  collectedAt: '2030-05-10',
}

function makeTranscript(overrides: Record<string, unknown> = {}) {
  return {
    ...commonFields,
    kind: 'transcript',
    itemKey: 'abc123',
    data: {
      language: 'pt',
      origin: 'auto',
      segments: [
        { startSeconds: 0, text: 'Hoje vamos fazer pão.' },
        { startSeconds: 4.5, text: 'Comece pela farinha.' },
      ],
    },
    ...overrides,
  }
}

function makeComment(overrides: Record<string, unknown> = {}) {
  return {
    position: 1,
    text: 'O meu ficou ótimo.',
    likes: 3,
    isReply: false,
    isFromChannelOwner: false,
    publishedAt: null,
    ...overrides,
  }
}

function makeComments(comments: unknown[] = [makeComment()]) {
  return { ...commonFields, kind: 'comments', itemKey: 'abc123', data: { comments } }
}

function makeVideo(overrides: Record<string, unknown> = {}) {
  return {
    ...commonFields,
    kind: 'video',
    itemKey: 'abc123',
    data: {
      details: [
        { label: 'views', value: 1200 },
        { label: 'canal', value: 'Forno da Vila' },
        { label: 'legendado', value: true },
        { label: 'duração', value: null },
      ],
    },
    ...overrides,
  }
}

function makeVideos(total: number) {
  return Array.from({ length: total }, (_, position) =>
    makeVideo({ itemKey: `video-${String(position).padStart(4, '0')}` }),
  )
}

describe('research material routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM research_materials')
    projectId = (await request<ProjectHttp>('POST', '/projects', bakery)).body.id
  })

  function request<Body>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  function materialsPath(id = projectId, research = 'youtube') {
    return `/projects/${id}/research-materials/${research}`
  }

  function save<Body = SaveBody>(items: unknown[], id = projectId) {
    return request<Body>('PUT', materialsPath(id), { items })
  }

  function count<Body = CountBody>(id = projectId) {
    return request<Body>('GET', materialsPath(id))
  }

  function list<Body = ListBody>(query: string, id = projectId) {
    return request<Body>('GET', `${materialsPath(id)}/items${query}`)
  }

  function read<Body = ResearchMaterialHttp>(materialId: string, id = projectId) {
    return request<Body>('GET', `${materialsPath(id)}/items/${materialId}`)
  }

  it('answers how many items were created and updated', async () => {
    const first = await save([makeVideo()])

    expect(first.status).toBe(200)
    expect(first.body).toEqual({ created: 1, updated: 0 })

    const second = await save([makeVideo(), makeVideo({ itemKey: 'def456' })])

    expect(second.body).toEqual({ created: 1, updated: 1 })
  })

  it('counts the items by kind, only the kinds that have items', async () => {
    expect((await count()).body).toEqual({ counts: [] })

    await save([makeTranscript(), makeVideo(), makeVideo({ itemKey: 'def456' })])
    const response = await count()

    expect(response.status).toBe(200)
    expect(response.body.counts).toHaveLength(2)
    expect(response.body.counts).toEqual(
      expect.arrayContaining([
        { kind: 'transcript', count: 1 },
        { kind: 'video', count: 2 },
      ]),
    )
  })

  it.each([
    ['transcript', makeTranscript()],
    ['comments', makeComments()],
    ['details', makeVideo()],
  ])('reads back a saved item with the %s data', async (_, item) => {
    await save([item])
    const [summary] = (await list(`?kind=${item.kind}`)).body.items
    const response = await read(summary.id)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ ...item, id: summary.id, projectId, research: 'youtube' })
  })

  it('lists the items of one kind without their data', async () => {
    await save([makeTranscript(), makeVideo()])
    const response = await list('?kind=transcript')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      items: [
        {
          ...commonFields,
          id: expect.any(String),
          projectId,
          research: 'youtube',
          kind: 'transcript',
          itemKey: 'abc123',
        },
      ],
      total: 1,
    })
  })

  it('splits fifty one items of a kind into two pages', async () => {
    await save(makeVideos(51))

    const firstPage = await list('?kind=video')
    const secondPage = await list('?kind=video&offset=50')

    expect(firstPage.body.items).toHaveLength(50)
    expect(firstPage.body.total).toBe(51)
    expect(secondPage.body.items.map((item) => item.itemKey)).toEqual(['video-0050'])
    expect(secondPage.body.total).toBe(51)
  })

  it.each([
    ['without the kind', '', 'kind'],
    ['with an unknown kind', '?kind=podcast', 'kind'],
    ['with a negative offset', '?kind=video&offset=-1', 'offset'],
  ])('refuses a list %s', async (_, query, field) => {
    const response = await list<ErrorBody>(query)

    expect(response.status).toBe(400)
    expect(response.body.error.fields?.map((issue) => issue.field)).toEqual([field])
  })

  it('accepts five hundred items in one batch and refuses one more', async () => {
    const refused = await save<ErrorBody>(makeVideos(501))

    expect(refused.status).toBe(400)
    expect(refused.body.error.code).toBe('VALIDATION_ERROR')
    expect(refused.body.error.fields?.map((issue) => issue.field)).toEqual(['items'])
    expect((await count()).body).toEqual({ counts: [] })

    expect((await save(makeVideos(500))).body).toEqual({ created: 500, updated: 0 })
  })

  it.each([
    [
      'a comment with its author',
      makeComments([makeComment({ author: 'Pessoa Inventada' })]),
      'items[1].data.comments[0].author',
    ],
    ['a link that is not http', makeVideo({ link: 'ftp://padaria.example/video' }), 'items[1].link'],
    ['data of another kind', makeTranscript({ data: makeVideo().data }), 'items[1].data.segments'],
    ['a key that is too long', makeVideo({ itemKey: 'a'.repeat(301) }), 'items[1].itemKey'],
    ['a title that is too long', makeVideo({ title: 'a'.repeat(501) }), 'items[1].title'],
    ['a day with time', makeVideo({ collectedAt: '2030-05-10T10:00:00Z' }), 'items[1].collectedAt'],
    [
      'a hundred and one details',
      makeVideo({ data: { details: Array.from({ length: 101 }, () => ({ label: 'views', value: 1 })) } }),
      'items[1].data.details',
    ],
    [
      'a detail value that is too long',
      makeVideo({ data: { details: [{ label: 'resultado', value: 'a'.repeat(20001) }] } }),
      'items[1].data.details[0].value',
    ],
    [
      'five thousand and one segments',
      makeTranscript({
        data: {
          language: 'pt',
          origin: 'auto',
          segments: Array.from({ length: 5001 }, (_, second) => ({ startSeconds: second, text: 'pão' })),
        },
      }),
      'items[1].data.segments',
    ],
    [
      'a comment text that is too long',
      makeComments([makeComment({ text: 'a'.repeat(20001) })]),
      'items[1].data.comments[0].text',
    ],
  ])('refuses %s and saves nothing of the batch', async (_, item, field) => {
    const response = await save<ErrorBody>([makeVideo({ itemKey: 'valid' }), item])

    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('VALIDATION_ERROR')
    expect(response.body.error.fields?.map((issue) => issue.field)).toContain(field)
    expect((await count()).body).toEqual({ counts: [] })
  })

  it('accepts a title and a detail value at their limits', async () => {
    const item = makeVideo({
      title: 'a'.repeat(500),
      data: { details: [{ label: 'resultado', value: 'a'.repeat(20000) }] },
    })

    expect((await save([item])).status).toBe(200)
  })

  it('accepts a comment text at its limit', async () => {
    const item = makeComments([makeComment({ text: 'a'.repeat(20000) })])

    expect((await save([item])).status).toBe(200)
  })

  it('refuses a research that is not in the list', async () => {
    const response = await request<ErrorBody>('PUT', materialsPath(projectId, 'seo'), { items: [] })

    expect(response.status).toBe(400)
    expect(response.body.error.fields?.map((issue) => issue.field)).toEqual(['research'])
  })

  it('answers project not found before checking the body', async () => {
    const unknown = createID().toValue()
    const responses = [
      await request<ErrorBody>('PUT', materialsPath(unknown), { items: 'nothing' }),
      await count<ErrorBody>(unknown),
      await list<ErrorBody>('?kind=video', unknown),
      await read<ErrorBody>(createID().toValue(), unknown),
    ]

    for (const response of responses) {
      expect(response.status).toBe(404)
      expect(response.body.error.code).toBe('PROJECT_NOT_FOUND')
    }
  })

  it('does not give the item of another project', async () => {
    await save([makeVideo()])
    const [summary] = (await list('?kind=video')).body.items
    const otherId = (await request<ProjectHttp>('POST', '/projects', bakery)).body.id
    const response = await read<ErrorBody>(summary.id, otherId)

    expect(response.status).toBe(404)
    expect(response.body.error).toEqual({
      code: 'RESEARCH_MATERIAL_NOT_FOUND',
      message: 'Research material not found',
    })
  })

  it('keeps the YouTube reads as they were before the material was saved', async () => {
    await new SqliteCompetitorRepository(app.database).replaceList({
      projectId: createID(projectId),
      competitors: ['Pão Trigal', 'Forno da Vila'].map((name) =>
        makeCompetitor({ name, projectId: createID(projectId) }),
      ),
    })
    const researchPath = `/projects/${projectId}/youtube-research`
    const collectionPath = `${researchPath}/collection`
    await request('PUT', collectionPath, makeYoutubeCollection())
    await new SqliteYoutubeResearchRepository(app.database).replaceForProject(
      YoutubeResearch.create({
        projectId: createID(projectId),
        document: makeYoutubeResearchDocument(),
      }),
    )
    const readYoutube = async () =>
      [await request('GET', researchPath), await request('GET', collectionPath)].map(
        ({ status, body }) => ({ status, body }),
      )
    const before = await readYoutube()

    const saved = await save([makeTranscript(), makeComments(), makeVideo()])

    expect(saved.status).toBe(200)
    expect(before.map((response) => response.status)).toEqual([200, 200])
    expect(await readYoutube()).toEqual(before)
  })
})
