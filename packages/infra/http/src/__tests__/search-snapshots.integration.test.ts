import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type {
  SearchSnapshotHttp,
  SearchSnapshotSummaryHttp,
} from '@infra/http/presenters/search-snapshot-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const ROWS = 1000
const BODY_LIMIT_BYTES = 1_048_576

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

type SnapshotBody = ReturnType<typeof buildBody>

function buildBody(overrides: Record<string, unknown> = {}) {
  return {
    property: 'sc-domain:acme.test',
    collectedAt: '2026-11-02',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-28',
    totals: { clicks: 1000, impressions: 40000, ctr: 2.5, position: 14.2 },
    queries: [
      { query: 'meeting notes', clicks: 40, impressions: 1000, ctr: 4, position: 9.4 },
      { query: 'ata de reunião', clicks: 5, impressions: 500, ctr: 1, position: 3.2 },
    ],
    pages: [
      { page: 'https://acme.test/blog/a', clicks: 30, impressions: 600, ctr: 5, position: 11.5 },
    ],
    indexing: {
      indexed: 90,
      notIndexed: 10,
      reasons: [{ reason: 'Crawled, currently not indexed', pages: 10 }],
    },
    ...overrides,
  }
}

describe('search snapshot routes', () => {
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
      'DELETE FROM search_snapshot_reasons; DELETE FROM search_snapshot_pages; DELETE FROM search_snapshot_queries; DELETE FROM search_snapshots; DELETE FROM seo_round_documents; DELETE FROM seo_round_competitors; DELETE FROM seo_rounds; DELETE FROM channel_findings; DELETE FROM channel_analyses; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects',
    )

    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })
    projectId = project.body.id
  })

  async function saveSnapshot(body: unknown, targetProjectId = projectId) {
    return sendJson<{ id: string; warnings: { check: string }[] } & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: `/projects/${targetProjectId}/search-snapshots`,
      body,
    })
  }

  async function readSnapshot(snapshotId: string, targetProjectId = projectId) {
    return sendJson<SearchSnapshotHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${targetProjectId}/search-snapshots/${snapshotId}`,
    })
  }

  async function listSnapshots(targetProjectId = projectId) {
    return sendJson<{ snapshots: SearchSnapshotSummaryHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${targetProjectId}/search-snapshots`,
    })
  }

  it('saves 1000 queries and 1000 pages inside the 1 MB body limit and reads their counts back', async () => {
    const body = buildBody({
      totals: { clicks: 900000, impressions: 90000000, ctr: 1, position: 12 },
      queries: Array.from({ length: ROWS }, (_, index) => ({
        query: `${'consulta longa de busca '.repeat(3)}${String(index).padStart(4, '0')}`,
        clicks: 1,
        impressions: 100,
        ctr: 1,
        position: 8.5,
      })),
      pages: Array.from({ length: ROWS }, (_, index) => ({
        page: `https://acme.test/${'blog/categoria/subcategoria/'.repeat(2)}post-${String(index).padStart(4, '0')}`,
        clicks: 1,
        impressions: 100,
        ctr: 1,
        position: 8.5,
      })),
    })

    const saved = await saveSnapshot(body)
    const latest = await readSnapshot('latest')

    expect(JSON.stringify(body).length).toBeLessThan(BODY_LIMIT_BYTES)
    expect(saved.status).toBe(201)
    expect(saved.body.warnings).toEqual([])
    expect(latest.status).toBe(200)
    expect(latest.body.queryCount).toBe(ROWS)
    expect(latest.body.pageCount).toBe(ROWS)
  })

  describe('refusals', () => {
    const refusals: {
      name: string
      body: () => SnapshotBody
      field: string
      code: string
      message: string
    }[] = [
      {
        name: 'a negative number',
        body: () => buildBody({ totals: { clicks: 1000, impressions: -1, ctr: 2.5, position: 14 } }),
        field: 'totals.impressions',
        code: 'NEGATIVE_NUMBER',
        message: 'totals.impressions must not be negative',
      },
      {
        name: 'more clicks than impressions in a row',
        body: () =>
          buildBody({
            queries: [
              ...Array.from({ length: 12 }, () => ({
                query: 'ok',
                clicks: 1,
                impressions: 100,
                ctr: 1,
                position: 5,
              })),
              { query: 'bad', clicks: 200, impressions: 100, ctr: 50, position: 5 },
            ],
          }),
        field: 'queries[12].clicks',
        code: 'CLICKS_ABOVE_IMPRESSIONS',
        message: 'queries[12].clicks must not be greater than impressions',
      },
      {
        name: 'a position below 1 with impressions',
        body: () =>
          buildBody({
            pages: [{ page: 'https://acme.test/a', clicks: 1, impressions: 10, ctr: 10, position: 0.5 }],
          }),
        field: 'pages[0].position',
        code: 'POSITION_BELOW_ONE',
        message: 'pages[0].position must be at least 1 when there are impressions',
      },
      {
        name: 'a CTR above 100',
        body: () => buildBody({ totals: { clicks: 10, impressions: 100, ctr: 150, position: 5 } }),
        field: 'totals.ctr',
        code: 'CTR_OUT_OF_RANGE',
        message: 'totals.ctr must be a percentage from 0 to 100',
      },
      {
        name: 'a period ending before it starts',
        body: () => buildBody({ periodStart: '2026-10-20', periodEnd: '2026-10-10' }),
        field: 'periodEnd',
        code: 'END_BEFORE_START',
        message: 'periodEnd must not be before periodStart',
      },
      {
        name: 'a period ending after the collection day',
        body: () => buildBody({ collectedAt: '2026-10-20', periodEnd: '2026-10-28' }),
        field: 'periodEnd',
        code: 'END_AFTER_COLLECTION',
        message: 'periodEnd must not be after collectedAt',
      },
      {
        name: 'queries adding up to more than the total',
        body: () =>
          buildBody({ totals: { clicks: 20, impressions: 40000, ctr: 0.05, position: 14 } }),
        field: 'totals.clicks',
        code: 'SUM_ABOVE_TOTAL',
        message: 'totals.clicks is lower than the sum of the queries (45)',
      },
      {
        name: 'more than 1000 queries',
        body: () =>
          buildBody({
            totals: { clicks: 100000, impressions: 9000000, ctr: 1, position: 10 },
            queries: Array.from({ length: ROWS + 1 }, () => ({
              query: 'q',
              clicks: 1,
              impressions: 10,
              ctr: 10,
              position: 5,
            })),
          }),
        field: 'queries',
        code: 'TOO_MANY_ROWS',
        message:
          'queries must have at most 1000 rows, export from the Search Console screen, which stops at 1000',
      },
    ]

    it.each(refusals)(
      'refuses $name, names the field and writes nothing',
      async ({ body, field, code, message }) => {
        const response = await saveSnapshot(body())

        expect(response.status).toBe(400)
        expect(response.body.error.code).toBe('VALIDATION_ERROR')
        expect(response.body.error.fields).toContainEqual({ field, code, message })
        expect(response.body.error.fields?.every((item) => item.message.startsWith(item.field))).toBe(true)
        expect((await listSnapshots()).body.snapshots).toEqual([])
      },
    )

    it.each([
      ['a month that does not exist', { collectedAt: '2026-13-45' }],
      ['a date with a time', { periodStart: '2026-10-01T00:00:00Z' }],
      ['a free text', { periodEnd: 'ontem' }],
    ])('refuses %s as a date and writes nothing', async (_name, override) => {
      const response = await saveSnapshot(buildBody(override))

      expect(response.status).toBe(400)
      expect(response.body.error.code).toBe('VALIDATION_ERROR')
      expect((await listSnapshots()).body.snapshots).toEqual([])
    })
  })

  it('answers 404 PROJECT_NOT_FOUND when the project does not exist', async () => {
    const response = await saveSnapshot(buildBody(), '00000000-0000-4000-8000-000000000000')

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('PROJECT_NOT_FOUND')
    expect(response.body.error.message).toBe('Project not found')
  })

  it('reads the latest snapshot with totals, indexing, near top ten, property warning and untouched days, and lists newest first', async () => {
    const first = await saveSnapshot(buildBody({ property: 'https://acme.test/' }))
    const second = await saveSnapshot(buildBody({ property: 'sc-domain:acme.test' }))

    const latest = await readSnapshot('latest')
    const older = await readSnapshot(first.body.id)
    const list = await listSnapshots()

    expect(second.status).toBe(201)
    expect(second.body.warnings.map((warning) => warning.check)).toEqual(['propertyChanged'])
    expect(latest.status).toBe(200)
    expect(latest.body).toMatchObject({
      id: second.body.id,
      property: 'sc-domain:acme.test',
      collectedAt: '2026-11-02',
      periodStart: '2026-10-01',
      periodEnd: '2026-10-28',
      totals: { clicks: 1000, impressions: 40000, ctr: 2.5, position: 14.2 },
      queryCount: 2,
      pageCount: 1,
      indexing: {
        indexed: 90,
        notIndexed: 10,
        reasons: [{ reason: 'Crawled, currently not indexed', pages: 10 }],
      },
    })
    expect(latest.body.nearTopTen.queries.map((row) => row.query)).toEqual(['meeting notes'])
    expect(latest.body.nearTopTen.pages.map((row) => row.page)).toEqual(['https://acme.test/blog/a'])
    expect(latest.body.warnings).toEqual([
      expect.objectContaining({
        check: 'propertyChanged',
        previousProperty: 'https://acme.test/',
        property: 'sc-domain:acme.test',
      }),
    ])
    expect(older.body.id).toBe(first.body.id)
    expect(older.body.property).toBe('https://acme.test/')
    expect(older.body.warnings).toEqual([])
    expect(list.body.snapshots.map((item) => [item.id, item.isLatest])).toEqual([
      [second.body.id, true],
      [first.body.id, false],
    ])
  })

  it('lists nothing and answers 404 SEARCH_SNAPSHOT_NOT_FOUND for latest and for an unknown id when the project has no snapshot', async () => {
    const list = await listSnapshots()
    const latest = await readSnapshot('latest')
    const unknown = await readSnapshot('00000000-0000-4000-8000-000000000000')

    expect(list.body.snapshots).toEqual([])
    expect(latest.status).toBe(404)
    expect(latest.body.error.code).toBe('SEARCH_SNAPSHOT_NOT_FOUND')
    expect(latest.body.error.message).toBe('Search snapshot not found')
    expect(unknown.status).toBe(404)
    expect(unknown.body.error.code).toBe('SEARCH_SNAPSHOT_NOT_FOUND')
  })
})
