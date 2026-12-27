import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { makePostCode } from '@domain/competitor-analysis/application/__tests__/utils/make-post-code'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { InstagramComparisonsHttp } from '@infra/http/presenters/instagram-comparisons-presenter'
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
  sendComments,
  sendExternalPage,
  sendPost,
  sendSessionBlock,
} from '@infra/http/__tests__/utils/instagram-client'

const BRAND_CODE = makePostCode('2026-08-01T12:00:00Z')
const CREATOR_CODE = 'DTaBcDeFgHi'
const SUBJECT = 'ata em português no celular'
const PAGE_URL = 'https://otter.example/survey'
const NORMAL_VIEWS = 1000
const BRAND_VIEWS = 3000
const TAB_MONTHS = ['10', '09', '08', '06', '05', '04']
const TAB_CODES = TAB_MONTHS.map((month) => makePostCode(`2026-${month}-01T12:00:00Z`))

describe('instagram comparisons', () => {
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

  function readComparisons<Body = InstagramComparisonsHttp>(
    collectionId = target.collectionId,
  ) {
    return sendJson<Body>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${target.projectId}/channels/instagram/collections/${collectionId}/comparisons`,
    })
  }

  async function saveMaterial() {
    const profile = await makeCompetitorProfileRecord(target)
    const tab = TAB_CODES.map((code, index) =>
      makeLinkRecord(code, {
        origin: 'video-tab',
        source: INSTAGRAM_COMPETITOR_HANDLE,
        position: index + 1,
        videoTabViews: code === BRAND_CODE ? BRAND_VIEWS : NORMAL_VIEWS,
      }),
    )
    const brandPost = makeFullPost(BRAND_CODE, { account: INSTAGRAM_COMPETITOR_HANDLE })

    await sendSessionBlock(target, makeSessionBlock(1, { records: [profile, ...tab] }))
    await sendPost(target, BRAND_CODE, {
      ...brandPost,
      facts: { ...brandPost.facts, publicPageViews: BRAND_VIEWS },
    })
    await sendPost(target, CREATOR_CODE, makeFullPost(CREATOR_CODE))
    await sendComments(target, CREATOR_CODE, {
      readAt: '2026-12-26T15:00:00-03:00',
      comments: [
        {
          number: 1,
          text: 'Does it write minutes in Portuguese?',
          kind: 'question',
          subject: SUBJECT,
          toolMentioned: 'Otter.ai',
        },
      ],
    })
    await sendExternalPage(target, {
      url: PAGE_URL,
      readAt: '2026-12-26T15:00:00-03:00',
      kind: 'study',
      publisher: 'Survey',
      facts: [
        {
          id: 'minutes-on-the-phone',
          statement: 'People ask for minutes on the phone',
          excerpt: 'minutes on my phone',
          excerptKind: 'quote',
          figure: null,
          sample: null,
          publishedAt: null,
          market: null,
          isSelfDeclared: false,
          questionIds: ['7.1'],
          brand: null,
          subject: SUBJECT,
          subjectMentions: 4,
        },
      ],
      notMeasured: {
        'facts.minutes-on-the-phone.figure': 'the page does not say',
        'facts.minutes-on-the-phone.sample': 'the page does not say',
        'facts.minutes-on-the-phone.publishedAt': 'the page does not say',
        'facts.minutes-on-the-phone.market': 'the page does not say',
      },
    })
  }

  it('answers the comparisons of what the API saved', async () => {
    await saveMaterial()

    const response = await readComparisons()

    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({
      collectionId: target.collectionId,
      readAt: '2026-12-26T16:10:00.000Z',
      bestAgainstCommon: {
        watchedBrandVideos: 1,
        comparableBrandVideos: 1,
        best: [BRAND_CODE],
        common: [],
      },
      openings: {
        rows: [{ openingType: 'pergunta', brands: [BRAND_CODE], creators: [CREATOR_CODE] }],
        unclassifiedVideos: 0,
      },
      subjects: {
        names: [SUBJECT],
        libraryPosts: 2,
        classifiedPosts: 2,
        gaps: [],
        closest: [
          {
            subject: SUBJECT,
            mentions: 5,
            sources: [
              { kind: 'page', reference: PAGE_URL, mentions: 4 },
              { kind: 'post', reference: CREATOR_CODE, mentions: 1 },
            ],
          },
        ],
        crowded: [],
        crowdedCoverage: { comparableVideos: 1, withSubject: 1, withOpening: 1, undecided: 0 },
      },
    })
    expect(response.body.languages.flatMap(({ rows }) => rows)).toContainEqual(
      expect.objectContaining({ kind: 'format', count: 1, total: 1 }),
    )
    expect(response.body.languages.map(({ language }) => language)).toEqual(['pt', 'en'])
    expect(response.body.product.groups).toHaveLength(3)
  })

  it('answers no date and no rows for a collection with nothing saved', async () => {
    const response = await readComparisons()

    expect(response.status).toBe(200)
    expect(response.body.readAt).toBeNull()
    expect(response.body.openings.rows).toEqual([])
  })

  it('answers 404 for a collection that does not exist', async () => {
    const response = await readComparisons<ErrorBody>('unknown')

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('INSTAGRAM_COLLECTION_NOT_FOUND')
  })
})
