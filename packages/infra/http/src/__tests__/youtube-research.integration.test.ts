import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { makeYoutubeResearchDocument } from '@domain/competitor-analysis/application/__tests__/factories/youtube-research'
import { makeYoutubeResearchChapters } from '@domain/competitor-analysis/application/__tests__/factories/youtube-research-chapters'
import {
  makeYoutubeTopics,
  makeYoutubeTopicVideo,
} from '@domain/competitor-analysis/application/__tests__/factories/youtube-research-topics'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type { YoutubeResearchHttp } from '@infra/http/presenters/youtube-research-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const ONE_MEGABYTE = 1024 * 1024

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

const competitor: YoutubeResearchHttp['competitors'][number] = {
  name: 'Fathom',
  channelUrl: 'https://www.youtube.com/channel/abc',
  subscribers: null,
  videosListed: 22,
  videosReported: 215,
  videosLast30Days: 4,
  videosLast90Days: 8,
  videosLast365Days: 22,
  medianViews: 113.5,
  maxViews: null,
  medianDurationSeconds: 126.5,
  mentions: { videos: 2, portuguese: 1, positive: 1, negative: 0, mixed: 1, neutral: 0, withCriticism: 1 },
  videos: [],
}

const comment: YoutubeResearchHttp['comments'][number] = {
  videoId: 'video-1',
  videoTitle: 'Fireflies vs Fellow',
  brand: null,
  kind: 'praise',
  topic: 'segurança e dados',
  language: 'en',
  summary: 'a menção chamou atenção',
  quote: 'the mention got my attention',
  likes: 0,
}

function buildDocument(overrides: Partial<YoutubeResearchHttp> = {}): YoutubeResearchHttp {
  return makeYoutubeResearchDocument({ competitors: [competitor], comments: [comment], ...overrides })
}

function buildDocumentLargerThan(bytes: number): YoutubeResearchHttp {
  const summary = 'a'.repeat(5000)
  const count = Math.ceil(bytes / summary.length)

  return buildDocument({ comments: Array.from({ length: count }, () => ({ ...comment, summary })) })
}

describe('youtube research routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM youtube_researches; DELETE FROM projects')
    const project = await request<ProjectHttp>('POST', '/projects', validProject)
    projectId = project.body.id
  })

  function request<Body>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  function save<Body = YoutubeResearchHttp>(document: unknown, id = projectId) {
    return request<Body>('PUT', `/projects/${id}/youtube-research`, document)
  }

  function read<Body = YoutubeResearchHttp>(id = projectId) {
    return request<Body>('GET', `/projects/${id}/youtube-research`)
  }

  function readStoredId() {
    return app.database.prepare('SELECT id FROM youtube_researches WHERE project_id = ?').pluck().get(projectId)
  }

  it('answers 201 on the first load and returns the same document', async () => {
    const document = buildDocument()

    const saved = await save(document)
    const found = await read()

    expect(saved.status).toBe(201)
    expect(saved.body).toEqual(document)
    expect(found.status).toBe(200)
    expect(found.body).toEqual(document)
  })

  it('returns the topics as they were saved, with a content chapter without themes', async () => {
    const chapters = makeYoutubeResearchChapters()
    delete chapters.content.themes
    const document = buildDocument({ chapters, topics: makeYoutubeTopics() })

    const saved = await save(document)
    const found = await read()

    expect(saved.status).toBe(201)
    expect(saved.body).toEqual(document)
    expect(found.body).toEqual(document)
  })

  it('refuses topics that point to a topic that does not exist and stores nothing', async () => {
    const topics = makeYoutubeTopics({ videos: [makeYoutubeTopicVideo({ topicId: 'nenhum' })] })

    const refused = await save<ErrorBody>(buildDocument({ topics }))

    expect(refused.status).toBe(400)
    expect(refused.body.error.code).toBe('VALIDATION_ERROR')
    expect(readStoredId()).toBeUndefined()
  })

  it('accepts a competitor without a channel', async () => {
    const saved = await save(buildDocument({ competitors: [{ ...competitor, channelUrl: null }] }))

    expect(saved.status).toBe(201)
    expect((await read()).body.competitors[0].channelUrl).toBeNull()
  })

  it('answers as if there were no research when the stored one is in the previous format', async () => {
    await save(buildDocument())
    app.database.exec(`UPDATE youtube_researches SET data = json_remove(data, '$.homeMarket')`)

    const found = await read<ErrorBody>()

    expect(found.status).toBe(404)
    expect(found.body.error.code).toBe('YOUTUBE_RESEARCH_NOT_FOUND')
  })

  it('keeps who paid a video', async () => {
    const video = {
      id: 'video-1',
      title: 'Resenha paga',
      channelId: 'channel-1',
      channelName: 'Canal',
      views: 10,
      publishedAt: null,
      language: 'en' as const,
      type: 'review' as const,
      mainBrand: 'Meetily',
      commercialSignal: 'sponsored' as const,
      commercialExcerpt: 'Presented by Zapier',
      sponsor: 'Zapier',
      timesChannelMedian: null,
      basis: 'metadata' as const,
      summary: null,
      brands: [],
    }
    const document = buildDocument({ videos: [video] })

    const saved = await save(document)

    expect(saved.status).toBe(201)
    expect((await read()).body.videos).toEqual([video])
  })

  it('answers 200 on the next load, replaces the document and keeps the id', async () => {
    await save(buildDocument())
    const firstId = readStoredId()

    const replaced = await save(buildDocument({ collectedAt: '2026-12-30', comments: [] }))

    expect(replaced.status).toBe(200)
    expect(readStoredId()).toBe(firstId)
    expect((await read()).body).toMatchObject({ collectedAt: '2026-12-30', comments: [] })
  })

  it('accepts a body larger than 1 MB', async () => {
    const document = buildDocumentLargerThan(2 * ONE_MEGABYTE)

    const saved = await save(document)

    expect(saved.status).toBe(201)
    expect((await read()).body.comments).toHaveLength(document.comments.length)
  })

  it('refuses a body larger than 5 MB and stores nothing', async () => {
    const refused = await save<ErrorBody>(buildDocumentLargerThan(5 * ONE_MEGABYTE))

    expect(refused.status).toBe(413)
    expect(refused.body.error).toEqual({
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body is larger than 5 MB, split the content into smaller parts',
    })
    expect(readStoredId()).toBeUndefined()
  })

  it('keeps the other routes limited to 1 MB', async () => {
    const refused = await request<ErrorBody>('POST', '/projects', {
      ...validProject,
      description: 'a'.repeat(ONE_MEGABYTE),
    })

    expect(refused.status).toBe(413)
    expect(refused.body.error.message).toBe('Request body is larger than 1 MB, split the content into smaller parts')
  })

  it.each([
    ['an author field in a comment', { comments: [{ ...comment, author: 'someone' }] }],
    ['a quote with a profile handle', { comments: [{ ...comment, quote: 'thanks @someone' }] }],
    ['a link that is not http', { competitors: [{ ...competitor, channelUrl: 'ftp://example.test' }] }],
    ['no competitor', { competitors: [] }],
    ['an unknown top level field', { author: 'someone' }],
    ['an incomplete set of chapters', { chapters: { channel: makeYoutubeResearchChapters().channel } }],
    ['no chapters', { chapters: undefined }],
    ['a field of the previous report', { lead: [] }],
    ['a chapter that moved to the market research', { chapters: { ...makeYoutubeResearchChapters(), market: {} } }],
    ['no home market', { homeMarket: undefined }],
  ])('refuses %s with 400', async (_description, change) => {
    const refused = await save<ErrorBody>({ ...buildDocument(), ...change })

    expect(refused.status).toBe(400)
    expect(refused.body.error.code).toBe('VALIDATION_ERROR')
    expect(readStoredId()).toBeUndefined()
  })

  it.each([
    ['a valid document', buildDocument()],
    ['an invalid document', {}],
  ])('answers PROJECT_NOT_FOUND when saving %s to an unknown project', async (_description, document) => {
    const refused = await save<ErrorBody>(document, 'unknown')

    expect(refused.status).toBe(404)
    expect(refused.body.error.code).toBe('PROJECT_NOT_FOUND')
  })

  it('answers PROJECT_NOT_FOUND when reading an unknown project', async () => {
    const found = await read<ErrorBody>('unknown')

    expect(found.status).toBe(404)
    expect(found.body.error.code).toBe('PROJECT_NOT_FOUND')
  })

  it('answers YOUTUBE_RESEARCH_NOT_FOUND before the first load', async () => {
    const found = await read<ErrorBody>()

    expect(found.status).toBe(404)
    expect(found.body.error).toEqual({
      code: 'YOUTUBE_RESEARCH_NOT_FOUND',
      message: 'YouTube research not collected yet',
    })
  })
})
