import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CHANNEL_ORDER } from '@domain/competitor-analysis'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type {
  LinkedinCompetitorHttp,
  LinkedinCompetitorSummaryHttp,
} from '@infra/http/presenters/linkedin-competitor-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const EXAMPLE_PATH = join(
  __dirname,
  '..',
  '..',
  '..',
  '..',
  '..',
  'docs',
  'pesquisa-linkedin',
  'exemplo',
  'app-posts-exemplo.json',
)
const example = JSON.parse(readFileSync(EXAMPLE_PATH, 'utf8')) as LinkedinCompetitorHttp

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

function buildCompetitor(name: string) {
  return {
    name,
    role: 'main',
    marketFocus: 'Pesquisa',
    services: 'Estudos',
    features: 'Posts',
    audience: 'Times',
    rationale: 'Aparece no LinkedIn',
    url: `https://${name.toLowerCase().replace(' ', '-')}.example`,
  }
}

describe('linkedin competitors routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec(
      'DELETE FROM linkedin_competitors; DELETE FROM channel_findings; DELETE FROM channel_analyses; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects',
    )
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })
    projectId = project.body.id
    await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/competitors`,
      body: { competitors: ['Alfa Pesquisa', 'Beta Insights'].map(buildCompetitor) },
    })
  })

  function path(name = 'Alfa Pesquisa') {
    return `/projects/${projectId}/channels/linkedin/competitors/${encodeURIComponent(name)}`
  }

  function put(body: unknown, name?: string) {
    return sendJson<LinkedinCompetitorHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: path(name),
      body,
    })
  }

  function get(name?: string) {
    return sendJson<LinkedinCompetitorHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: path(name),
    })
  }

  it('answers 404 before the first save and accepts the example file as is', async () => {
    const before = await get()
    expect(before.status).toBe(404)
    expect(before.body.error.code).toBe('LINKEDIN_POSTS_NOT_FOUND')

    const saved = await put(example)
    expect(saved.status).toBe(201)

    const read = await get()
    expect(read.status).toBe(200)
    expect(read.body).toEqual({ ...example, name: 'Alfa Pesquisa', normalizedName: expect.any(String) })
  })

  function list() {
    return sendJson<{ competitors: LinkedinCompetitorSummaryHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/channels/linkedin/competitors`,
    })
  }

  it('accepts 50 long posts and replaces only the saved competitor on the second save', async () => {
    const longPosts = Array.from({ length: 50 }, (_, position) => ({
      ...example.posts[0],
      text: 'a'.repeat(1500),
      url: `https://www.linkedin.com/feed/update/urn:li:activity:${position}/`,
    }))
    const firstAlfaCollectedAt = '2026-12-01T09:00:00-03:00'
    const betaCollectedAt = '2026-12-03T11:30:00-03:00'
    const secondAlfaCollectedAt = '2026-12-06T15:20:00-03:00'

    expect((await put({ ...example, collectedAt: firstAlfaCollectedAt, posts: longPosts })).status).toBe(201)
    expect((await get()).body.posts).toHaveLength(50)
    expect(
      (await put({ ...example, competitor: 'Beta Insights', collectedAt: betaCollectedAt, followers: null }, 'Beta Insights'))
        .status,
    ).toBe(201)

    const betaBefore = await get('Beta Insights')
    const listBefore = await list()
    expect(listBefore.body.competitors).toEqual([
      expect.objectContaining({
        name: 'Alfa Pesquisa',
        status: 'complete',
        followers: 18400,
        collectedAt: firstAlfaCollectedAt,
        postCount: 50,
      }),
      expect.objectContaining({
        name: 'Beta Insights',
        status: 'complete',
        followers: null,
        collectedAt: betaCollectedAt,
        postCount: 10,
      }),
    ])

    const replaced = await put({ ...example, collectedAt: secondAlfaCollectedAt, posts: [example.posts[0]] })
    expect(replaced.status).toBe(200)

    const listAfter = await list()
    expect(listAfter.body.competitors).toEqual([
      expect.objectContaining({
        name: 'Alfa Pesquisa',
        status: 'complete',
        followers: 18400,
        collectedAt: secondAlfaCollectedAt,
        postCount: 1,
      }),
      listBefore.body.competitors[1],
    ])
    expect((await get()).body.posts).toHaveLength(1)
    expect(await get('Beta Insights')).toEqual(betaBefore)
  })

  it('refuses posts beyond the limits with the invalid fields named', async () => {
    const tooMany = await put({ ...example, posts: Array.from({ length: 51 }, () => example.posts[0]) })
    expect(tooMany.status).toBe(400)
    expect(tooMany.body.error.fields?.map((field) => field.field)).toContain('posts')

    const invalid = await put({
      ...example,
      posts: [{ ...example.posts[0], text: 'a'.repeat(1501), format: 'gif', url: 'não é url' }],
    })
    expect(invalid.body.error.fields?.map((field) => field.field)).toEqual([
      'posts[0].format',
      'posts[0].text',
      'posts[0].url',
    ])
  })

  it('answers 404 COMPETITOR_NOT_FOUND for a name outside the project list', async () => {
    const saved = await put(example, 'Fantasma')
    expect(saved.status).toBe(404)
    expect(saved.body.error.code).toBe('COMPETITOR_NOT_FOUND')
  })

  it('keeps the saved posts unchanged when the synthesis is saved afterwards', async () => {
    await put(example)
    await put({ ...example, competitor: 'Beta Insights' }, 'Beta Insights')
    const alfaBefore = await get()
    const betaBefore = await get('Beta Insights')
    const listBefore = await list()

    const synthesis = await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/channels/linkedin`,
      body: {
        score: 7,
        rationale: 'Canal com boa tração',
        bestContent: { type: 'Vídeo curto', evidence: '10 mil views', basis: 'fact' },
        findings: [
          { competitor: 'Alfa Pesquisa', aspect: 'format', kind: 'hypothesis', statement: 'Publica checklists' },
        ],
      },
    })
    expect(synthesis.status).toBe(201)

    expect(alfaBefore.status).toBe(200)
    expect(await get()).toEqual(alfaBefore)
    expect(await get('Beta Insights')).toEqual(betaBefore)
    expect(await list()).toEqual(listBefore)
  })

  it('accepts posts and representative posts without textTruncated and an audience without note, and returns them complete', async () => {
    const [{ textTruncated: _postFlag, ...postWithoutFlag }] = example.posts
    const [{ textTruncated: _representativeFlag, ...representativePostWithoutFlag }] =
      example.people!.representatives[0].posts
    const { note: _note, ...audienceWithoutNote } = example.people!.audience!
    const body = {
      ...example,
      posts: [postWithoutFlag],
      people: {
        ...example.people,
        audience: audienceWithoutNote,
        representatives: [
          { ...example.people!.representatives[0], posts: [representativePostWithoutFlag] },
        ],
      },
    }

    expect((await put(body)).status).toBe(201)

    const read = (await get()).body
    expect(read.posts[0].textTruncated).toBe(false)
    expect(read.people!.representatives[0].posts[0].textTruncated).toBe(false)
    expect(read.people!.audience!.note).toBe('')
  })

  describe('people', () => {
    const readRepresentative = example.people!.representatives[0]
    const unreadRepresentative = example.people!.representatives[3]

    function buildPeople(representatives: unknown[]) {
      return { ...example.people, representatives }
    }

    function representativesWith(readCount: number, total: number) {
      return Array.from({ length: total }, (_, position) =>
        position < readCount ? readRepresentative : unreadRepresentative,
      )
    }

    async function fieldsOf(body: unknown) {
      const result = await put(body)
      expect(result.status).toBe(400)
      return result.body.error.fields?.map((field) => field.field)
    }

    it('accepts 10 representatives with 3 reading 5 posts each and returns them as saved', async () => {
      const fivePosts = Array.from({ length: 5 }, () => readRepresentative.posts[0])
      const representatives = [
        ...Array.from({ length: 3 }, () => ({ ...readRepresentative, posts: fivePosts })),
        ...representativesWith(0, 7),
      ]
      const body = { ...example, people: buildPeople(representatives) }

      expect((await put(body)).status).toBe(201)
      expect((await get()).body.people).toEqual(body.people)
    })

    it('accepts a file without people', async () => {
      const { people: _removed, ...withoutPeople } = example

      expect((await put(withoutPeople)).status).toBe(201)
      expect((await get()).body.people).toBeUndefined()
    })

    it('refuses 11 representatives, 4 read representatives and 6 posts of one representative', async () => {
      expect(await fieldsOf({ ...example, people: buildPeople(representativesWith(0, 11)) })).toEqual([
        'people.representatives',
      ])
      expect(await fieldsOf({ ...example, people: buildPeople(representativesWith(4, 4)) })).toEqual([
        'people.representatives',
      ])

      const sixPosts = Array.from({ length: 6 }, () => readRepresentative.posts[0])
      expect(
        await fieldsOf({
          ...example,
          people: buildPeople([{ ...readRepresentative, posts: sixPosts }]),
        }),
      ).toEqual(['people.representatives[0].posts'])
    })

    it('refuses invalid representative values naming each field', async () => {
      const invalid = {
        ...readRepresentative,
        seniority: 'boss',
        profileUrl: 'não é url',
        engagement: [{ ...readRepresentative.engagement[0], kind: 'like' }],
        posts: [{ ...readRepresentative.posts[0], text: 'a'.repeat(601) }],
      }

      expect(await fieldsOf({ ...example, people: buildPeople([invalid]) })).toEqual([
        'people.representatives[0].seniority',
        'people.representatives[0].profileUrl',
        'people.representatives[0].engagement[0].kind',
        'people.representatives[0].posts[0].text',
      ])
    })

    it('refuses a count of 0 in audience and names the commenter field it does not accept', async () => {
      const zeroCount = {
        ...example.people,
        audience: { ...example.people!.audience, roles: [{ label: 'CEO', count: 0 }] },
      }
      expect(await fieldsOf({ ...example, people: zeroCount })).toEqual(['people.audience.roles[0].count'])

      const withName = buildPeople([{ ...readRepresentative, commenterName: 'Maria' }])
      expect(await fieldsOf({ ...example, people: withName })).toEqual([
        'people.representatives[0].commenterName',
      ])
    })
  })

  describe('newsletter', () => {
    const hasNewsletter = example.newsletter!
    const item = hasNewsletter.items[0]

    function buildNewsletter(overrides: Record<string, unknown>) {
      return { ...hasNewsletter, ...overrides }
    }

    async function fieldsOf(newsletter: unknown) {
      const result = await put({ ...example, newsletter })
      expect(result.status).toBe(400)
      return result.body.error.fields?.map((field) => field.field)
    }

    it('accepts 3 newsletters with 5 editions each and returns them as saved', async () => {
      const items = Array.from({ length: 3 }, () => item)
      const body = { ...example, newsletter: buildNewsletter({ items }) }

      expect((await put(body)).status).toBe(201)
      expect((await get()).body.newsletter).toEqual(body.newsletter)
    })

    it('accepts none and not_seen without items, null values and an absent newsletter', async () => {
      for (const status of ['none', 'not_seen']) {
        const withoutItems = { ...example, newsletter: { status } }
        expect((await put(withoutItems)).status).toBe(status === 'none' ? 201 : 200)
        expect((await get()).body.newsletter).toEqual({ status, items: [], note: null })

        const withNote = { ...example, newsletter: { status, note: 'x' } }
        expect((await put(withNote)).status).toBe(200)
        expect((await get()).body.newsletter).toEqual({ status, items: [], note: 'x' })
      }

      const nulls = buildNewsletter({
        items: [
          {
            ...item,
            url: null,
            subscribers: null,
            editions: [{ title: 'Sem data', publishedAt: null, url: null }],
          },
        ],
      })
      expect((await put({ ...example, newsletter: nulls })).status).toBeLessThan(300)

      const { newsletter: _removed, ...withoutNewsletter } = example
      expect((await put(withoutNewsletter)).status).toBeLessThan(300)
      expect((await get()).body.newsletter).toBeUndefined()
    })

    it('refuses 4 newsletters, 6 editions and long texts naming the fields', async () => {
      expect(await fieldsOf(buildNewsletter({ items: Array.from({ length: 4 }, () => item) }))).toEqual([
        'newsletter.items',
      ])
      expect(
        await fieldsOf(
          buildNewsletter({ items: [{ ...item, editions: Array.from({ length: 6 }, () => item.editions[0]) }] }),
        ),
      ).toEqual(['newsletter.items[0].editions'])

      const longTexts = {
        ...item,
        editions: [{ ...item.editions[0], title: 'a'.repeat(201) }],
        reading: { ...item.reading, text: 'b'.repeat(601) },
      }
      expect(await fieldsOf(buildNewsletter({ items: [longTexts] }))).toEqual([
        'newsletter.items[0].editions[0].title',
        'newsletter.items[0].reading.text',
      ])
    })

    it('refuses an unknown status, negative subscribers and items outside the has status', async () => {
      expect(await fieldsOf(buildNewsletter({ status: 'maybe' }))).toEqual(['newsletter.status'])
      expect(await fieldsOf(buildNewsletter({ items: [{ ...item, subscribers: -1 }] }))).toEqual([
        'newsletter.items[0].subscribers',
      ])
      expect(await fieldsOf(buildNewsletter({ status: 'none' }))).toEqual(['newsletter.items'])
    })
  })

  describe('contracts that stay as before', () => {
    const otherChannels = CHANNEL_ORDER.filter((channel) => channel !== 'linkedin')

    function buildAnalysis(findingCount = 1) {
      return {
        score: 7,
        rationale: 'Canal com boa tração',
        bestContent: { type: 'Vídeo curto', evidence: '10 mil views', basis: 'fact' },
        findings: Array.from({ length: findingCount }, () => ({
          competitor: 'Alfa Pesquisa',
          aspect: 'format',
          kind: 'hypothesis',
          statement: 'Publica checklists',
        })),
      }
    }

    function read(readPath: string) {
      return sendJson<unknown>({ baseUrl: app.baseUrl, method: 'GET', path: `/projects/${projectId}${readPath}` })
    }

    async function snapshot() {
      const paths = [
        ...otherChannels.map((channel) => `/channels/${channel}`),
        '/channels',
        '/competitors',
        '/seo/rounds',
      ]
      return Promise.all(paths.map(async (readPath) => (await read(readPath)).body))
    }

    it('keeps the other channels, the list of competitors and SEO unchanged after saving posts', async () => {
      for (const channel of otherChannels) {
        await sendJson({
          baseUrl: app.baseUrl,
          method: 'PUT',
          path: `/projects/${projectId}/channels/${channel}`,
          body: buildAnalysis(),
        })
      }
      const before = await snapshot()
      const linkedinBefore = await read('/channels/linkedin')

      await put(example)
      await put({ ...example, competitor: 'Beta Insights' }, 'Beta Insights')

      expect(await snapshot()).toEqual(before)
      expect(await read('/channels/linkedin')).toEqual(linkedinBefore)
    })

    it('keeps GET /channels/linkedin as the synthesis only, with 30 findings accepted and 31 refused', async () => {
      const save = (findingCount: number) =>
        sendJson<ErrorBody>({
          baseUrl: app.baseUrl,
          method: 'PUT',
          path: `/projects/${projectId}/channels/linkedin`,
          body: buildAnalysis(findingCount),
        })
      await put(example)

      expect((await save(30)).status).toBe(201)
      const refused = await save(31)
      expect(refused.status).toBe(400)
      expect(refused.body.error.fields).toEqual([
        { field: 'findings', code: 'TOO_MANY_ITEMS', message: 'findings must have at most 30 items' },
      ])

      const analysis = await read('/channels/linkedin')
      expect(analysis.status).toBe(200)
      expect((analysis.body as { findings: unknown[] }).findings).toHaveLength(30)
      expect(analysis.body).not.toHaveProperty('posts')
    })
  })
})
