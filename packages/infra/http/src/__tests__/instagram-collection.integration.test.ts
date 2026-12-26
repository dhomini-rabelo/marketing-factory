import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ChannelAnalysisHttp } from '@infra/http/presenters/channel-analysis-presenter'
import type {
  InstagramCollectionHttp,
  InstagramCollectionProgressHttp,
  InstagramCollectionSummaryHttp,
} from '@infra/http/presenters/instagram-collection-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

const competitor = {
  name: 'Otter.ai',
  role: 'main',
  marketFocus: 'Reuniões',
  services: 'Transcrição',
  features: 'Resumo',
  audience: 'Times',
  rationale: 'Aparece nas buscas',
  url: 'https://otter.example',
}

const initialAnalysis = {
  score: 7,
  rationale: 'Canal com boa tração',
  bestContent: { type: 'Vídeo curto', evidence: '10 mil views', basis: 'fact' },
  findings: [
    {
      competitor: 'Otter.ai',
      aspect: 'format',
      kind: 'hypothesis',
      statement: 'Publica vídeos curtos',
    },
  ],
}

describe('instagram collection routes', () => {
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
      'DELETE FROM instagram_collections; DELETE FROM channel_findings; DELETE FROM channel_analyses; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects',
    )

    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })
    projectId = project.body.id
  })

  async function approveCompetitors() {
    await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/competitors`,
      body: { competitors: [competitor] },
    })
    await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/competitors-approval`,
      body: { approved: true },
    })
  }

  function collectionsPath(targetProjectId = projectId) {
    return `/projects/${targetProjectId}/channels/instagram/collections`
  }

  function openCollection<Body = InstagramCollectionHttp>(
    overrides: Record<string, unknown> = {},
    targetProjectId = projectId,
  ) {
    return sendJson<Body>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: collectionsPath(targetProjectId),
      body: { startedAt: '2026-12-26', openedBy: 'grok-login-reading', ...overrides },
    })
  }

  function listCollections() {
    return sendJson<{ collections: InstagramCollectionSummaryHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: collectionsPath(),
    })
  }

  function getCollection<Body = InstagramCollectionProgressHttp>(collectionId: string) {
    return sendJson<Body>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `${collectionsPath()}/${collectionId}`,
    })
  }

  function getInstagramAnalysis() {
    return sendJson<ChannelAnalysisHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/channels/instagram`,
    })
  }

  it('keeps two dated collections and leaves the channel analysis as it was', async () => {
    await approveCompetitors()
    await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/channels/instagram`,
      body: initialAnalysis,
    })
    const analysisBefore = await getInstagramAnalysis()

    const first = await openCollection()
    const second = await openCollection({
      startedAt: '2026-12-30',
      openedBy: 'external-pages',
      startNew: true,
    })
    const list = await listCollections()
    const latest = await getCollection('latest')
    const older = await getCollection(first.body.id)
    const analysisAfter = await getInstagramAnalysis()

    expect([first.status, second.status]).toEqual([201, 201])
    expect(list.status).toBe(200)
    expect(list.body.collections).toEqual([
      { ...second.body, status: 'partial', isLatest: true },
      { ...first.body, status: 'partial', isLatest: false },
    ])
    expect(latest.body).toMatchObject({ id: second.body.id, startedAt: '2026-12-30' })
    expect(older.body).toMatchObject({ id: first.body.id, startedAt: '2026-12-26' })
    expect(analysisBefore.status).toBe(200)
    expect(analysisAfter.body).toEqual(analysisBefore.body)
  })

  it('reads the progress of a collection that has not received anything', async () => {
    await approveCompetitors()
    const opened = await openCollection()

    const progress = await getCollection(opened.body.id)

    expect(progress.status).toBe(200)
    expect(progress.body).toEqual({
      id: opened.body.id,
      startedAt: '2026-12-26',
      status: 'partial',
      steps: [
        { step: 1, status: 'not-started', sessions: 0, missing: [] },
        {
          step: 2,
          status: 'not-started',
          sessions: 0,
          missing: [
            { part: 'respostas', reason: 'as respostas ainda não têm onde ser gravadas' },
          ],
        },
      ],
      pages: {
        grok: { used: 0, limit: 120 },
        claudeInstagram: { used: 0, limit: 500 },
        external: { used: 0, limit: 100 },
      },
      posts: { total: 0, discarded: 0, partial: 0, awaitingRead: 0 },
    })
  })

  it('answers 200 with the same collection when the date repeats', async () => {
    await approveCompetitors()
    const first = await openCollection()

    const repeated = await openCollection({ openedBy: 'external-pages' })
    const list = await listCollections()

    expect(repeated.status).toBe(200)
    expect(repeated.body).toEqual(first.body)
    expect(list.body.collections).toHaveLength(1)
  })

  it('refuses a second open collection with the id of the latest one', async () => {
    await approveCompetitors()
    const first = await openCollection()

    const refused = await openCollection<ErrorBody>({ startedAt: '2026-12-30' })
    const list = await listCollections()

    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('INSTAGRAM_COLLECTION_ALREADY_OPEN')
    expect(refused.body.error.collectionId).toBe(first.body.id)
    expect(list.body.collections).toHaveLength(1)
  })

  it('answers 409 NO_ACTIVE_COMPETITORS before the competitors are approved', async () => {
    const refused = await openCollection<ErrorBody>()

    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('NO_ACTIVE_COMPETITORS')
  })

  it('answers 404 for a missing project or collection', async () => {
    const unknownProject = await openCollection<ErrorBody>({}, 'unknown')
    const noLatest = await getCollection<ErrorBody>('latest')
    const unknownCollection = await getCollection<ErrorBody>('unknown')

    expect(unknownProject.status).toBe(404)
    expect(unknownProject.body.error.code).toBe('PROJECT_NOT_FOUND')
    expect(noLatest.status).toBe(404)
    expect(noLatest.body.error.code).toBe('INSTAGRAM_COLLECTION_NOT_FOUND')
    expect(unknownCollection.status).toBe(404)
    expect(unknownCollection.body.error.code).toBe('INSTAGRAM_COLLECTION_NOT_FOUND')
  })

  it('answers 400 with the invalid fields', async () => {
    await approveCompetitors()

    const refused = await openCollection<ErrorBody>({
      startedAt: '2026-02-30',
      openedBy: 'someone',
      startNew: 'yes',
    })

    expect(refused.status).toBe(400)
    expect(refused.body.error.code).toBe('VALIDATION_ERROR')
    expect(refused.body.error.fields?.map((field) => field.field)).toEqual([
      'startedAt',
      'openedBy',
      'startNew',
    ])
  })
})
