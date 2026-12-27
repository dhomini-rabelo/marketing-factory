import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  INSTAGRAM_COMPETITOR_HANDLE,
  InstagramTarget,
  makeCompetitorProfileRecord,
  makeFullPost,
  makeLinkRecord,
  makeSessionBlock,
  openInstagramTarget,
  resetInstagramData,
  sendCreator,
  sendPost,
  sendSessionBlock,
} from '@infra/http/__tests__/utils/instagram-client'
import { makePostCode } from '@domain/competitor-analysis/application/__tests__/utils/make-post-code'

const HANDLE = 'mpaige13'
const VIDEO_URL = 'https://www.instagram.com/p/DgFw8w-xrJD/'

const OLD_CODES = [
  '2026-10-20',
  '2026-10-19',
  '2026-10-18',
  '2026-10-17',
  '2026-10-16',
  '2025-01-01',
].map((day, sequence) => makePostCode(`${day}T12:00:00Z`, sequence))

const followers = {
  value: 56700,
  asPublished: '56,7 mil',
  readAt: '2026-12-26',
  sourceUrl: 'https://example.com/creators',
  dateOnSource: null,
  isInstagramOnly: true,
}

const connection = {
  kind: 'tag',
  brand: 'Fathom',
  url: VIDEO_URL,
  readAt: '2026-12-26T15:00:00-03:00',
}

const foundThrough = {
  kind: 'hashtag',
  source: 'ainotetaker',
  url: null,
  foundAt: '2026-12-26T15:00:00-03:00',
}

const creator = {
  readAt: '2026-12-26T15:00:00-03:00',
  language: 'en',
  accountType: 'creator',
  area: 'productivity',
  areaDetail: 'productivity tips',
  audience: 'remote workers',
  profileUnavailable: false,
  followers,
  foundThrough: [foundThrough],
  connections: [connection],
  hasPartnershipNotice: false,
}

describe('instagram creators', () => {
  let app: TestApp
  let target: InstagramTarget

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    resetInstagramData(app)
    target = await openInstagramTarget(app)
  })

  function countStoredCreators() {
    return app.database.prepare('SELECT COUNT(*) AS creators FROM instagram_creators').get()
  }

  function refuse(body: object, handle = HANDLE) {
    return sendCreator<ErrorBody>(target, handle, body)
  }

  function readRefusedFields(body: ErrorBody) {
    return body.error.fields?.map((field) => field.field)
  }

  function listCreators<Body>(collectionId = target.collectionId) {
    return sendJson<Body>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${target.projectId}/channels/instagram/collections/${collectionId}/creators`,
    })
  }

  const emptySummary = (language: string) => ({
    language,
    total: 0,
    measured: 0,
    medianViews: null,
    aboveNormal: null,
    belowNormal: null,
    withoutResult: null,
    withResult: 0,
    medianTimesNormal: null,
    connectionsMeasured: 0,
    withConnection: null,
  })

  it('lists no creator and the zeroed summary of a collection without creators', async () => {
    const response = await listCreators()

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      collectionId: target.collectionId,
      creators: [],
      summary: [emptySummary('pt'), emptySummary('en'), emptySummary('other')],
    })
  })

  it('lists a saved creator with what was calculated about it', async () => {
    await sendCreator(target, HANDLE, creator)

    const response = await listCreators()

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      collectionId: target.collectionId,
      creators: [
        {
          ...creator,
          handle: HANDLE,
          profileUrl: `https://www.instagram.com/${HANDLE}/`,
          readAt: '2026-12-26T18:00:00.000Z',
          followers: { ...followers, readAt: '2026-12-26T00:00:00.000Z', origin: 'delivery' },
          foundThrough: [{ ...foundThrough, foundAt: '2026-12-26T18:00:00.000Z' }],
          connections: [{ ...connection, readAt: '2026-12-26T18:00:00.000Z' }],
          habitualViews: null,
          lastVideo: null,
          citedTools: [],
          videos: [],
          isInLibrary: false,
          notMeasured: {
            habitualViews: 'video-tab-not-read',
            lastVideo: 'video-tab-not-read',
            citedTools: 'no-library-posts',
          },
        },
      ],
      summary: [emptySummary('pt'), emptySummary('en'), emptySummary('other')],
    })
  })

  it('lists a creator with its video tab, its video and the summary filled', async () => {
    const codes = OLD_CODES.map((code, position) =>
      makeLinkRecord(code, {
        origin: 'video-tab',
        source: HANDLE,
        position: position + 1,
        videoTabViews: position === 5 ? 600 : (position + 1) * 100,
      }),
    )
    await sendSessionBlock(target, makeSessionBlock(1, { records: codes }))
    await sendPost(
      target,
      OLD_CODES[5],
      makeFullPost(OLD_CODES[5], {
        account: HANDLE,
        publishedAt: '2025-01-01T12:00:00.000Z',
        facts: { ...makeFullPost(OLD_CODES[5]).facts, publicPageViews: 600 },
      }),
    )
    await sendCreator(target, HANDLE, creator)

    const response = await listCreators()

    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({
      creators: [
        {
          handle: HANDLE,
          habitualViews: { median: 350, lowest: 100, highest: 600, measuredVideos: 6 },
          lastVideo: {
            publishedAt: '2026-10-20T12:00:00.000Z',
            tabReadAt: '2026-12-26T11:00:00.000Z',
          },
          videos: [{ code: OLD_CODES[5], timesNormal: 2, reason: null }],
          isInLibrary: true,
        },
      ],
      summary: [
        emptySummary('pt'),
        {
          ...emptySummary('en'),
          total: 1,
          measured: 1,
          withResult: 1,
          connectionsMeasured: 1,
          withConnection: 1,
        },
        emptySummary('other'),
      ],
    })
  })

  it('refuses to list the creators of a collection of another project', async () => {
    const other = await openInstagramTarget(app)

    const response = await listCreators<ErrorBody>(other.collectionId)

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('INSTAGRAM_COLLECTION_NOT_FOUND')
  })

  it('creates a creator with 201 and answers it as saved', async () => {
    const response = await sendCreator(target, HANDLE, creator)

    expect(response.status).toBe(201)
    expect(response.body).toEqual({
      ...creator,
      handle: HANDLE,
      profileUrl: `https://www.instagram.com/${HANDLE}/`,
      readAt: '2026-12-26T18:00:00.000Z',
      followers: { ...followers, readAt: '2026-12-26T00:00:00.000Z' },
      foundThrough: [{ ...foundThrough, foundAt: '2026-12-26T18:00:00.000Z' }],
      connections: [{ ...connection, readAt: '2026-12-26T18:00:00.000Z' }],
      notMeasured: {},
    })
  })

  it('completes with 200 the creator sent with @ and capitals', async () => {
    await sendCreator(target, HANDLE, {
      ...creator,
      followers: null,
      connections: [],
      notMeasured: { followers: 'profile did not open' },
    })

    const response = await sendCreator(target, '@MPaige13', {
      ...creator,
      readAt: '2026-12-26T18:00:00-03:00',
      foundThrough: [{ ...foundThrough, kind: 'tagged', source: 'otter_ai' }],
      connections: [connection, { ...connection, brand: 'Otter' }],
    })

    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({
      handle: HANDLE,
      readAt: '2026-12-26T18:00:00.000Z',
      followers: { value: 56700 },
      foundThrough: [{ source: 'ainotetaker' }, { source: 'otter_ai' }],
      connections: [{ brand: 'Fathom' }, { brand: 'Otter' }],
      notMeasured: {},
    })
    expect(countStoredCreators()).toEqual({ creators: 1 })
  })

  it('answers 409 with the fields that already hold another value', async () => {
    await sendCreator(target, HANDLE, creator)

    const response = await refuse({ ...creator, language: 'pt', area: 'sales' })

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('INSTAGRAM_PART_ALREADY_SAVED')
    expect(readRefusedFields(response.body)).toEqual(['language', 'area'])
  })

  it.each([
    ['followers without date', { followers: { ...followers, readAt: undefined } }, 'followers.readAt'],
    [
      'followers without source',
      { followers: { ...followers, sourceUrl: undefined } },
      'followers.sourceUrl',
    ],
    [
      'followers without the Instagram only mark',
      { followers: { ...followers, isInstagramOnly: undefined } },
      'followers.isInstagramOnly',
    ],
    [
      'followers summed from several networks',
      { followers: { ...followers, isInstagramOnly: false } },
      'followers.isInstagramOnly',
    ],
    ['an unknown field', { email: 'someone@example.com' }, 'email'],
    ['nothing that found it', { foundThrough: [] }, 'foundThrough'],
    ['no language', { language: undefined }, 'language'],
    ['an empty field without reason', { audience: null }, 'audience'],
  ])('answers 400 for %s and saves nothing', async (_label, overrides, field) => {
    const response = await refuse({ ...creator, ...overrides })

    expect(response.status).toBe(400)
    expect(readRefusedFields(response.body)).toContain(field)
    expect(countStoredCreators()).toEqual({ creators: 0 })
  })

  it('answers 400 saying what is wrong with the handle and with a text naming a person', async () => {
    const response = await refuse({ ...creator, audience: 'ana@example.com' }, 'mpaige-13')

    expect(response.status).toBe(400)
    expect(response.body.error.fields).toEqual([
      {
        field: 'handle',
        code: 'INVALID_HANDLE',
        message: 'handle must have at most 30 letters, numbers, dots or underscores',
      },
      {
        field: 'audience',
        code: 'PERSON_HANDLE_NOT_ALLOWED',
        message: 'audience must not have an e-mail or an @ handle, write it without them',
      },
    ])
    expect(countStoredCreators()).toEqual({ creators: 0 })
  })

  it('answers 400 on handle for the account of a competitor', async () => {
    const record = await makeCompetitorProfileRecord(target)

    await sendSessionBlock(target, makeSessionBlock(1, { records: [record] }))

    const response = await refuse(creator, INSTAGRAM_COMPETITOR_HANDLE)

    expect(response.status).toBe(400)
    expect(response.body.error.fields).toEqual([
      expect.objectContaining({ field: 'handle', code: 'COMPETITOR_ACCOUNT_IS_NOT_CREATOR' }),
    ])
    expect(countStoredCreators()).toEqual({ creators: 0 })
  })

  it('answers 404 for the collection of another project', async () => {
    const other = await openInstagramTarget(app)

    const response = await sendCreator<ErrorBody>(
      { ...target, projectId: other.projectId },
      HANDLE,
      creator,
    )

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('INSTAGRAM_COLLECTION_NOT_FOUND')
    expect(countStoredCreators()).toEqual({ creators: 0 })
  })
})
