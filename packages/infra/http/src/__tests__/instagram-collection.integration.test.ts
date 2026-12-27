import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { INSTAGRAM_QUESTION_IDS } from '@domain/competitor-analysis'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ChannelAnalysisHttp } from '@infra/http/presenters/channel-analysis-presenter'
import type {
  InstagramCollectionHttp,
  InstagramCollectionProgressHttp,
  InstagramCollectionSummaryHttp,
} from '@infra/http/presenters/instagram-collection-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import {
  makeCompetitorProfileRecord,
  makeFullPost,
  makeHashtagRecord,
  makeLinkRecord,
  makeSessionBlock,
  readPost,
  sendPost,
  sendSessionBlock,
} from '@infra/http/__tests__/utils/instagram-client'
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
      'DELETE FROM instagram_post_topics; DELETE FROM instagram_posts; DELETE FROM instagram_session_pages; DELETE FROM instagram_sessions; DELETE FROM instagram_links; DELETE FROM instagram_hashtags; DELETE FROM instagram_profiles; DELETE FROM instagram_collections; DELETE FROM channel_findings; DELETE FROM channel_analyses; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects',
    )

    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })
    projectId = project.body.id
  })

  async function openTargetOfProject() {
    await approveCompetitors()
    const collection = await openCollection()

    return { app, projectId, collectionId: collection.body.id }
  }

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

  it('saves the reading in parts and reads it back complete', async () => {
    const target = await openTargetOfProject()
    const code = 'DgFw8w-xrJD'
    const record = await makeCompetitorProfileRecord(target)
    const post = makeFullPost(code)
    const notRead = { 'facts.followers': 'the public page did not show it' }

    await sendSessionBlock(target, makeSessionBlock(1, { records: [record, makeHashtagRecord()] }))
    await sendSessionBlock(target, makeSessionBlock(2, { records: [makeLinkRecord(code)] }))
    const first = await sendPost(target, code, {
      ...post,
      facts: { ...post.facts, followers: null, caption: null },
      claudeReading: undefined,
      notMeasured: {
        ...notRead,
        'facts.caption': 'not read yet',
        'claudeReading.openingType': 'not classified yet',
        'claudeReading.opening': 'not watched yet',
        'claudeReading.structure': 'not watched yet',
        'claudeReading.whyItWorked': 'not watched yet',
        'claudeReading.comparedWith': 'not watched yet',
        'claudeReading.tone': 'not classified yet',
        'claudeReading.usesHumor': 'not classified yet',
        'claudeReading.videoKind': 'not classified yet',
        'claudeReading.productMoment': 'not classified yet',
        'claudeReading.whoAppears': 'not classified yet',
        'claudeReading.speechOrText': 'not classified yet',
        'claudeReading.endingType': 'not classified yet',
        'claudeReading.narrowSubjects': 'not classified yet',
      },
    })
    const second = await sendPost(target, code, {
      ...post,
      facts: { caption: post.facts.caption, followers: null },
      notMeasured: notRead,
    })
    const progress = await getCollection(target.collectionId)
    const detail = await readPost(target, code)
    const { followers, publicPageViews, ...facts } = second.body.facts

    expect(first.status).toBe(201)
    expect(first.body.facts.caption).toBeNull()
    expect(first.body.notMeasured['facts.caption']).toBe('not read yet')
    expect(second.status).toBe(200)
    expect(second.body).toEqual({
      code,
      link: post.link,
      account: post.account,
      accountType: post.accountType,
      language: post.language,
      publishedAt: post.publishedAt,
      publishedAtSource: post.publishedAtSource,
      format: post.format,
      readAt: post.readAt,
      unavailableSince: null,
      topics: post.topics,
      facts: {
        ...post.facts,
        followers: null,
        likesReadAt: post.readAt,
        commentsReadAt: post.readAt,
      },
      claudeReading: post.claudeReading,
      notMeasured: notRead,
    })
    expect(progress.body.steps[0].sessions).toBe(2)
    expect(detail.status).toBe(200)
    expect(detail.body).toEqual({
      ...second.body,
      commentReading: null,
      facts,
      publicPageViews: { value: publicPageViews, readAt: post.readAt, reason: null },
      followers: {
        value: followers,
        readAt: null,
        source: post.link,
        reason: notRead['facts.followers'],
      },
      videoTabViews: { value: null, readAt: null, handle: null, reason: 'video-tab-not-read' },
      viewsPerFollower: null,
      viewsPerFollowerReason: 'followers-not-measured',
      timesNormal: null,
      timesNormalReason: 'video-tab-not-read',
      timesNormalMark: null,
    })
  })

  it('completes a saved empty list of mentioned brands and then protects the names', async () => {
    const target = await openTargetOfProject()
    const code = 'DgFw8w-xrJD'
    const post = makeFullPost(code)
    const withBrands = (mentionedBrands: string[]) => ({
      ...post,
      facts: { ...post.facts, mentionedBrands },
    })

    const first = await sendPost(target, code, withBrands([]))
    const completed = await sendPost(target, code, withBrands(['Fathom']))
    const emptied = await sendPost<ErrorBody>(target, code, withBrands([]))
    const replaced = await sendPost<ErrorBody>(target, code, withBrands(['Otter']))
    const detail = await readPost(target, code)

    expect(first.status).toBe(201)
    expect(completed.status).toBe(200)
    expect(completed.body.facts.mentionedBrands).toEqual(['Fathom'])
    expect(emptied.status).toBe(409)
    expect(replaced.status).toBe(409)
    expect(detail.body.facts.mentionedBrands).toEqual(['Fathom'])
  })

  it('refuses a value left out without the reason and saves nothing', async () => {
    const target = await openTargetOfProject()
    const code = 'DgFw8w-xrJD'
    const post = makeFullPost(code)

    const refused = await sendPost<ErrorBody>(target, code, {
      ...post,
      facts: { ...post.facts, followers: null, caption: undefined },
      notMeasured: { 'facts.likes': 'hidden' },
    })
    const stored = app.database.prepare('SELECT COUNT(*) AS posts FROM instagram_posts').get()

    expect(refused.status).toBe(400)
    expect(refused.body.error.code).toBe('VALIDATION_ERROR')
    expect(refused.body.error.fields).toEqual([
      {
        field: 'facts.followers',
        code: 'NOT_MEASURED_WITHOUT_REASON',
        message: 'facts.followers is empty, give the reason in notMeasured',
      },
      {
        field: 'facts.caption',
        code: 'NOT_MEASURED_WITHOUT_REASON',
        message: 'facts.caption is empty, give the reason in notMeasured',
      },
      {
        field: 'facts.likes',
        code: 'REASON_FOR_MEASURED_FIELD',
        message: 'facts.likes has a value, remove its reason from notMeasured',
      },
    ])
    expect(stored).toEqual({ posts: 0 })
  })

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
            {
              part: 'respostas',
              reason: `perguntas sem resposta gravada ou que esperam esta etapa: ${INSTAGRAM_QUESTION_IDS.join(', ')}`,
            },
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
