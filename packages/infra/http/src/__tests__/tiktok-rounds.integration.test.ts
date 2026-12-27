import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  TiktokAccountConfirmation,
  TiktokCertainty,
  TiktokChapterId,
  TiktokCompetitorAd,
  TiktokEvidenceWarning,
  TiktokMarket,
  TiktokPageSource,
  TiktokPagesStudy,
  TiktokPost,
  TiktokStatementKind,
  TiktokVideoGroup,
  TiktokWebPage,
} from '@domain/competitor-analysis'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type {
  TiktokRoundHttp,
  TiktokRoundSummaryHttp,
} from '@infra/http/presenters/tiktok-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { BodyPath, changeBody } from '@infra/http/__tests__/utils/change-body'
import {
  buildTiktokPages,
  buildTiktokQueries,
  buildTiktokRoundBody,
  buildTiktokVideoSearch,
} from '@infra/http/__tests__/utils/tiktok-round-body'

const MEGABYTE = 1024 * 1024
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

type ExpectedRejection = [field: string, code: string, reason: string]

const TONE_PATH = ['content', 'ads', 0, 'sheet', 'tone']
const TONE_FIELD = 'content.ads[0].sheet.tone'
const TONE_OPTIONS = 'must be one of: informal, neutro, formal, não dá para saber, { other }'

const UNLISTED_URL = 'https://example.com/unlisted'
const QUOTE_PATH = ['customers', 'points', 0, 'quotes', 0]
const QUOTE_FIELD = 'customers.points[0].quotes[0]'

function repeat<Item>(item: Item, length: number, change: (position: number) => Partial<Item>) {
  return Array.from({ length }, (_, position) => ({ ...item, ...change(position) }))
}

function buildBodyWithPages(length: number, competitor: string | null) {
  const body = buildTiktokRoundBody()
  const extraPage: TiktokWebPage = { url: UNLISTED_URL, competitor, opened: true }

  body.web.pages.push(
    ...repeat(extraPage, length, (position) => ({
      url: `https://example.com/page-${position}`,
      opened: position % 2 === 0,
    })),
  )

  return body
}

function buildBodyWithAds(marketAds: number, competitorAds: number) {
  const body = buildTiktokRoundBody()
  const [ad] = body.content.ads
  const [competitorAd] = body.competitors.ads

  body.content.ads = repeat(ad, marketAds, (position) => ({ id: `ad-${position + 1}` }))
  body.competitors.ads = repeat<TiktokCompetitorAd>(competitorAd, competitorAds, (position) => ({
    id: `competitor-ad-${position + 1}`,
  }))

  return body
}

function buildBodyWithCreators(brazil: number, abroad: number) {
  const body = buildTiktokRoundBody()
  const [creator] = body.creators.fromTool
  const buildCreators = (market: TiktokMarket, length: number) =>
    repeat(creator, length, (position) => ({
      market,
      handle: `${market}.${position}`,
      video: { ...creator.video, id: `${market}-video-${position}` },
    }))

  body.creators.fromTool = [
    ...buildCreators(TiktokMarket.BRAZIL, brazil),
    ...buildCreators(TiktokMarket.ABROAD, abroad),
  ]

  return body
}

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

describe('tiktok round routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM tiktok_rounds; DELETE FROM projects')

    projectId = await createProject()
  })

  async function createProject() {
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })

    return project.body.id
  }

  function createRound(body: unknown = buildTiktokRoundBody(), targetProjectId = projectId) {
    return sendJson<{ id: string } & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: `/projects/${targetProjectId}/channels/tiktok/rounds`,
      body,
    })
  }

  function replaceRound(roundId: string, body: unknown, targetProjectId = projectId) {
    return sendJson<{ id: string } & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${targetProjectId}/channels/tiktok/rounds/${roundId}`,
      body,
    })
  }

  function readRound(roundId: string, targetProjectId = projectId) {
    return sendJson<TiktokRoundHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${targetProjectId}/channels/tiktok/rounds/${roundId}`,
    })
  }

  function listRounds(targetProjectId = projectId) {
    return sendJson<{ rounds: TiktokRoundSummaryHttp[] } & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${targetProjectId}/channels/tiktok/rounds`,
    })
  }

  function expectRejectionAnswer(
    response: { status: number; body: ErrorBody },
    rejections: ExpectedRejection[],
  ) {
    expect(response.status).toBe(400)
    expect(response.body.error).toEqual({
      code: 'TIKTOK_ROUND_REJECTED',
      message: `Invalid fields: ${rejections.map(([field]) => field).join(', ')}`,
      fields: rejections.map(([field, code, reason]) => ({
        field,
        code,
        message: expect.stringContaining(`${field} ${reason}`),
      })),
    })
  }

  async function expectRejected(body: unknown, rejections: ExpectedRejection[]) {
    const refused = await createRound(body)
    const list = await listRounds()

    expectRejectionAnswer(refused, rejections)
    expect(list.body.rounds).toEqual([])
  }

  it('keeps the previous round whole and lists the newest one first', async () => {
    const firstBody = buildTiktokRoundBody({ collectedAt: '2026-12-01' })
    const first = await createRound(firstBody)
    const second = await createRound(buildTiktokRoundBody({ collectedAt: '2026-12-15' }))

    const list = await listRounds()
    const firstRead = await readRound(first.body.id)

    expect(first.status).toBe(201)
    expect(second.status).toBe(201)
    expect(list.body.rounds).toMatchObject([
      { id: second.body.id, collectedAt: '2026-12-15', status: 'complete', done: 33, total: 33 },
      { id: first.body.id, collectedAt: '2026-12-01', status: 'complete', done: 33, total: 33 },
    ])
    expect(firstRead.body.data).toEqual(firstBody)
  })

  it('records a partial round and completes it later keeping its identity', async () => {
    const complete = buildTiktokRoundBody()
    const created = await createRound(
      buildTiktokRoundBody({ queries: complete.queries.slice(0, 16) }),
    )

    const partial = await readRound(created.body.id)
    const replaced = await replaceRound(created.body.id, complete)
    const completed = await readRound(created.body.id)

    expect(partial.body.status).toBe('partial')
    expect(partial.body.missingQueries).toEqual(
      Array.from({ length: 17 }, (_, offset) => offset + 17),
    )
    expect(partial.body.blocks.map(({ done, total }) => `${done}/${total}`)).toEqual([
      '16/16',
      '0/7',
      '0/6',
      '0/4',
    ])
    expect(replaced.status).toBe(200)
    expect(completed.body).toMatchObject({
      id: created.body.id,
      createdAt: partial.body.createdAt,
      status: 'complete',
      done: 33,
      total: 33,
      missingQueries: [],
    })
  })

  it('answers not found for a project that does not exist', async () => {
    const responses = [
      await createRound(buildTiktokRoundBody(), UNKNOWN_ID),
      await listRounds(UNKNOWN_ID),
      await readRound(UNKNOWN_ID, UNKNOWN_ID),
      await replaceRound(UNKNOWN_ID, buildTiktokRoundBody(), UNKNOWN_ID),
    ]

    for (const response of responses) {
      expect(response.status).toBe(404)
      expect(response.body.error.code).toBe('PROJECT_NOT_FOUND')
    }
  })

  it('answers not found for an unknown round and for a round of another project', async () => {
    const otherProjectId = await createProject()
    const other = await createRound(buildTiktokRoundBody(), otherProjectId)

    const responses = [
      await readRound(UNKNOWN_ID),
      await replaceRound(UNKNOWN_ID, buildTiktokRoundBody()),
      await readRound(other.body.id),
      await replaceRound(other.body.id, buildTiktokRoundBody()),
    ]

    for (const response of responses) {
      expect(response.status).toBe(404)
      expect(response.body.error.code).toBe('TIKTOK_ROUND_NOT_FOUND')
    }
  })

  it('stores a full round larger than the general body limit', async () => {
    const body = buildTiktokRoundBody()
    body.creators.searchedWords = ['a'.repeat(2 * MEGABYTE)]

    const created = await createRound(body)
    const replaced = await replaceRound(created.body.id, body)

    expect(created.status).toBe(201)
    expect(replaced.status).toBe(200)
  })

  it('refuses a round above the document limit and says not to split it', async () => {
    const created = await createRound()
    const oversized = buildTiktokRoundBody()
    oversized.creators.searchedWords = ['a'.repeat(5 * MEGABYTE)]

    const refusals = [await createRound(oversized), await replaceRound(created.body.id, oversized)]
    const list = await listRounds()

    for (const refused of refusals) {
      expect([refused.status, refused.body.error.code]).toEqual([413, 'PAYLOAD_TOO_LARGE'])
      expect(refused.body.error.message).toContain('larger than 5 MB: nothing was saved')
      expect(refused.body.error.message).toContain('do not split it')
    }
    expect(list.body.rounds).toHaveLength(1)
  })

  it('lists no rounds for a project that has none', async () => {
    const list = await listRounds()

    expect(list.status).toBe(200)
    expect(list.body).toEqual({ rounds: [] })
  })

  it('refuses a tone outside the list naming the options and accepts the corrected body', async () => {
    await expectRejected(changeBody(TONE_PATH, 'sarcástico'), [
      [TONE_FIELD, 'INVALID_OPTION', TONE_OPTIONS],
    ])

    const corrected = await createRound(changeBody(TONE_PATH, 'formal'))

    expect(corrected.status).toBe(201)
  })

  it('accepts a listed value written as other', async () => {
    const created = await createRound(changeBody(TONE_PATH, { other: 'sarcástico' }))
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(read.body.data.content.ads[0].sheet.tone).toEqual({ other: 'sarcástico' })
  })

  it('keeps the supply of a theme that the tool does not show as missing, not as no', async () => {
    const theme = {
      term: 'meeting notes',
      popularity: 'alta',
      lowSupply: { missing: 'a ferramenta não mostra' },
      contentTheme: null,
      evidence: buildTiktokRoundBody().opportunities.tests[0].evidence,
    }

    const created = await createRound(changeBody(['content', 'themes', 'abroad'], [theme]))
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(read.body.data.content.themes.abroad).toEqual([theme])
  })

  it('refuses a test tied to a format that is not suggested', async () => {
    await expectRejected(changeBody(['opportunities', 'tests', 0, 'formatTitle'], 'missing'), [
      [
        'opportunities.tests[0].formatTitle',
        'RULE_BROKEN',
        'names the format missing, which is not suggested in this round',
      ],
    ])
  })

  it('refuses two suggested formats with the same title', async () => {
    const [format] = buildTiktokRoundBody().opportunities.formats

    await expectRejected(changeBody(['opportunities', 'formats', 1], format), [
      [
        'opportunities.formats[1].title',
        'RULE_BROKEN',
        `repeats the format title ${format.title}, give each suggested format its own title`,
      ],
    ])
  })

  it('refuses the same id in two lists a test can be inspired by', async () => {
    const [ad] = buildTiktokRoundBody().content.ads

    await expectRejected(changeBody(['competitors', 'ads', 0, 'id'], ad.id), [
      [
        'competitors.ads[0].id',
        'RULE_BROKEN',
        `repeats the id ${ad.id}, content.ads, content.describedVideos, competitors.ads, creators.fromTool[].video and tiktokPages.posts[].videoId cannot share an id`,
      ],
    ])
  })

  it('refuses an unknown field', async () => {
    await expectRejected(changeBody(['content', 'ads', 0, 'shares'], '10'), [
      ['content.ads[0].shares', 'UNKNOWN_FIELD', 'is not a field of this body, remove it'],
    ])
  })

  it('refuses a date that does not exist', async () => {
    await expectRejected(changeBody(['collectedAt'], '2026-02-30'), [
      ['collectedAt', 'INVALID_FORMAT', 'must be a real date in YYYY-MM-DD'],
    ])
  })

  it('returns two shape errors together', async () => {
    const body = changeBody(['collectedAt'], '2026-02-30')

    await expectRejected(changeBody(TONE_PATH, 'sarcástico', body), [
      ['collectedAt', 'INVALID_FORMAT', 'must be a real date in YYYY-MM-DD'],
      [TONE_FIELD, 'INVALID_OPTION', TONE_OPTIONS],
    ])
  })

  it('keeps the previous version when a replacement is refused', async () => {
    const body = buildTiktokRoundBody()
    const created = await createRound(body)

    const refused = await replaceRound(created.body.id, changeBody(TONE_PATH, 'sarcástico'))
    const read = await readRound(created.body.id)

    expectRejectionAnswer(refused, [[TONE_FIELD, 'INVALID_OPTION', TONE_OPTIONS]])
    expect(read.body.data).toEqual(body)
  })

  it('refuses contact, bio and demographics of a creator and never returns them', async () => {
    const body = buildTiktokRoundBody()
    const [creator] = body.creators.fromTool
    const personalData = { email: 'a@example.com', bio: 'Mãe de dois', demographics: '25 a 34' }
    const removal = 'must not be stored, remove it and tell the user what was removed'
    body.creators.fromTool = [{ ...creator, ...personalData }]

    await expectRejected(
      body,
      Object.keys(personalData).map((key) => [
        `creators.fromTool[0].${key}`,
        'FORBIDDEN_FIELD',
        removal,
      ]),
    )

    body.creators.fromTool = [creator]
    const created = await createRound(body)
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(JSON.stringify(read.body.data)).not.toMatch(/"(email|bio|demographics)":/)
  })

  it('refuses the ninth creator from Brazil and the fifth from abroad', async () => {
    await expectRejected(buildBodyWithCreators(9, 5), [
      ['creators.fromTool[8]', 'TOO_MANY', 'is above the limit of 8 creators for the market brazil'],
      ['creators.fromTool[13]', 'TOO_MANY', 'is above the limit of 4 creators for the market abroad'],
    ])

    const created = await createRound(buildBodyWithCreators(8, 4))

    expect(created.status).toBe(201)
  })

  it.each(['measured', 'sample', 'sourceName', 'url', 'period', 'country'])(
    'refuses a study without %s',
    async (field) => {
      await expectRejected(changeBody(['content', 'studies', 0, field], undefined), [
        [`content.studies[0].${field}`, 'REQUIRED', 'is required'],
      ])
    },
  )

  it.each([
    { page: 'not listed', path: ['content', 'studies', 0, 'url'], value: UNLISTED_URL },
    { page: 'listed as not opened', path: ['web', 'pages', 2, 'opened'], value: false },
  ])('refuses a study whose page was $page', async ({ path, value }) => {
    await expectRejected(changeBody(path, value), [
      [
        'content.studies[0].url',
        'RULE_BROKEN',
        'was not opened in this round, open the page and list it in web.pages with opened: true, send reused: true',
      ],
    ])
  })

  it.each([false, true])('accepts a reused study with offline %s', async (offline) => {
    const body = buildTiktokRoundBody()
    const [study] = body.content.studies
    body.content.studies = [{ ...study, url: UNLISTED_URL, reused: true, offline }]

    const created = await createRound(body)

    expect(created.status).toBe(201)
  })

  it('keeps theme, pain and promise of an ad as hypotheses', async () => {
    const sheetPath = ['content', 'ads', 0, 'sheet']
    const fields = ['theme', 'pain', 'promise']
    const facts = fields.reduce<unknown>(
      (body, field) => changeBody([...sheetPath, field, 'kind'], 'fact', body),
      buildTiktokRoundBody(),
    )

    await expectRejected(
      facts,
      fields.map((field) => [
        `content.ads[0].sheet.${field}.kind`,
        'INVALID_OPTION',
        'must be one of: hypothesis',
      ]),
    )

    const created = await createRound()
    const read = await readRound(created.body.id)

    expect(read.body.data.content.ads[0].sheet).toMatchObject({
      theme: { kind: 'hypothesis' },
      pain: { kind: 'hypothesis' },
      promise: { kind: 'hypothesis' },
    })
  })

  it.each<{ path: BodyPath; field: string }>([
    { path: ['content', 'ads', 0, 'opening'], field: 'content.ads[0].opening' },
    {
      path: ['content', 'ads', 0, 'sheet', 'onScreenText'],
      field: 'content.ads[0].sheet.onScreenText',
    },
  ])('accepts 200 characters and refuses 201 in $field', async ({ path, field }) => {
    await expectRejected(changeBody(path, 'a'.repeat(201)), [
      [field, 'TOO_LONG', 'must have at most 200 characters'],
    ])

    const created = await createRound(changeBody(path, 'a'.repeat(200)))

    expect(created.status).toBe(201)
  })

  it.each([
    { field: 'title', value: undefined },
    { field: 'format', value: undefined },
    { field: 'formatTitle', value: undefined },
    { field: 'theme', value: undefined },
    { field: 'tone', value: undefined },
    { field: 'openingExample', value: undefined },
    { field: 'inspiredByIds', value: undefined },
    { field: 'inspiredByIds', value: [] },
    { field: 'publications', value: undefined },
    { field: 'metric', value: undefined },
    { field: 'unknown', value: undefined },
    { field: 'from', value: undefined },
    { field: 'evidence', value: undefined },
  ])('refuses a suggested test with $field as $value', async ({ field, value }) => {
    await expectRejected(changeBody(['opportunities', 'tests', 0, field], value), [
      [`opportunities.tests[0].${field}`, 'REQUIRED', 'is required'],
    ])
  })

  it('accepts a complete suggested test of an account without history', async () => {
    const created = await createRound()
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(read.body.data.opportunities.tests[0].accountHistory).toBeNull()
  })

  it.each(['tests', 'formats', 'creatorsToContact'] as const)(
    'refuses a fourth item in the suggested %s',
    async (list) => {
      const buildBody = (length: number) => {
        const body = buildTiktokRoundBody()
        const [item] = body.opportunities[list]

        const items = repeat<object>(item, length, (position) =>
          list === 'formats' && position > 0 ? { title: `format ${position}` } : {},
        )

        return changeBody(['opportunities', list], items, body)
      }

      await expectRejected(buildBody(4), [
        [`opportunities.${list}`, 'TOO_MANY', 'must have at most 3 items'],
      ])

      const created = await createRound(buildBody(3))

      expect(created.status).toBe(201)
    },
  )

  it.each(['url', 'readAt', 'market'])('refuses an evidence without %s', async (field) => {
    await expectRejected(changeBody(['customers', 'blockers', 0, field], undefined), [
      [`customers.blockers[0].${field}`, 'REQUIRED', 'is required'],
    ])
  })

  it.each([
    { support: 'a single evidence', evidenceCount: 1, warnings: [], sources: 1 },
    {
      support: 'two evidences seen only in search',
      evidenceCount: 2,
      warnings: [TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH],
      sources: 0,
    },
  ])('refuses a conclusion backed by $support', async ({ evidenceCount, warnings, sources }) => {
    const body = buildTiktokRoundBody()
    const [conclusion] = body.summary.conclusions

    conclusion.evidences = conclusion.evidences
      .slice(0, evidenceCount)
      .map((evidence) => ({ ...evidence, warnings }))

    await expectRejected(body, [
      [
        'summary.conclusions[0].evidences',
        'RULE_BROKEN',
        `has ${sources} supporting sources, use at least 2 different pages or queries`,
      ],
    ])
  })

  function buildBodyWithUnconfirmedAccounts(queryNumbers: number[], certainty: TiktokCertainty) {
    const tiktokPages = buildTiktokPages()
    const [confirmedProfile] = tiktokPages.profiles
    const unconfirmedProfiles = ['otter.ai', 'fireflies'].map((account, position) => ({
      item: position + 2,
      owner: { brand: account },
      account,
      confirmation: TiktokAccountConfirmation.UNCONFIRMED,
      followers: '1 mil',
    }))
    const body = buildTiktokRoundBody({
      scriptVersion: 2,
      tiktokPages: {
        ...tiktokPages,
        pages: [
          ...tiktokPages.pages,
          ...[2, 3].map((item) => ({ ...tiktokPages.pages[0], item })),
        ],
        profiles: [confirmedProfile, ...unconfirmedProfiles],
      },
    })
    const [conclusion] = body.summary.conclusions

    conclusion.certainty = certainty
    conclusion.evidences = queryNumbers.map((queryNumber) => ({
      origin: 'annotation',
      kind: TiktokStatementKind.FACT,
      tool: 'Página do TikTok',
      queryNumber,
      collectedAt: '2026-12-20',
      url: null,
      example: false,
      chapterId: TiktokChapterId.MARKET,
    }))

    return body
  }

  it.each<{
    support: string
    queryNumbers: number[]
    certainty: TiktokCertainty
    rejection: ExpectedRejection
  }>([
    {
      support: 'only accounts not confirmed',
      queryNumbers: [2, 3],
      certainty: TiktokCertainty.LOW,
      rejection: [
        'summary.conclusions[0].evidences',
        'RULE_BROKEN',
        'is supported only by accounts not confirmed, add a source outside them, confirm the account with proofUrl, or remove the conclusion',
      ],
    },
    {
      support: 'an account not confirmed with medium certainty',
      queryNumbers: [1, 2],
      certainty: TiktokCertainty.MEDIUM,
      rejection: [
        'summary.conclusions[0].certainty',
        'RULE_BROKEN',
        'must be "baixa", the conclusion cites the unconfirmed account @otter.ai',
      ],
    },
  ])(
    'refuses a conclusion backed by $support and saves nothing',
    async ({ queryNumbers, certainty, rejection }) => {
      await expectRejected(buildBodyWithUnconfirmedAccounts(queryNumbers, certainty), [rejection])
    },
  )

  it('saves a low certainty conclusion with a confirmed source and keeps the account unconfirmed', async () => {
    const body = buildBodyWithUnconfirmedAccounts([1, 2], TiktokCertainty.LOW)

    const created = await createRound(body)
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(read.body.data.tiktokPages?.profiles).toEqual(body.tiktokPages?.profiles)
  })

  it('refuses the name of a customer in a quote', async () => {
    await expectRejected(changeBody([...QUOTE_PATH, 'name'], 'Maria'), [
      [`${QUOTE_FIELD}.name`, 'FORBIDDEN_FIELD', 'must not be stored'],
    ])
  })

  it('refuses a quote of 201 characters', async () => {
    await expectRejected(changeBody([...QUOTE_PATH, 'statement'], 'a'.repeat(201)), [
      [`${QUOTE_FIELD}.statement`, 'TOO_LONG', 'must have at most 200 characters'],
    ])
  })

  it('accepts 110 web pages, one cited in two chapters, and refuses the 111th', async () => {
    await expectRejected(buildBodyWithPages(107, null), [
      ['web.pages[110]', 'TOO_MANY', 'is above the limit of 110 web pages per round'],
    ])

    const body = buildBodyWithPages(106, null)
    body.web.pages.push({ ...body.web.pages[0] })
    const citedInTwoChapters = [
      body.competitors.onTikTok[0].evidences[0].url,
      body.opportunities.crossReading[0].customers.evidences[0].url,
    ]
    const created = await createRound(body)

    expect(new Set(citedInTwoChapters)).toEqual(new Set([body.web.pages[0].url]))
    expect(created.status).toBe(201)
  })

  it('refuses the tenth page about a competitor, counting the pages not opened', async () => {
    await expectRejected(buildBodyWithPages(10, 'tl;dv'), [
      ['web.pages[13]', 'TOO_MANY', 'is above the limit of 9 web pages about tl;dv'],
    ])

    const created = await createRound(buildBodyWithPages(9, 'tl;dv'))

    expect(created.status).toBe(201)
  })

  it('refuses a cited page that is not listed', async () => {
    await expectRejected(changeBody(['customers', 'blockers', 0, 'url'], UNLISTED_URL), [
      [
        'customers.blockers[0].url',
        'RULE_BROKEN',
        `${UNLISTED_URL} is not an opened page of web.pages, list it there with opened: true, or add "visto só na busca" or "reaproveitado"`,
      ],
    ])
  })

  it('keeps the original reading date of an evidence reused from an earlier round', async () => {
    await createRound()
    const body = buildTiktokRoundBody({ collectedAt: '2026-12-15' })
    const [blocker] = body.customers.blockers
    body.customers.blockers = [
      {
        ...blocker,
        url: UNLISTED_URL,
        readAt: '2026-11-01',
        warnings: [TiktokEvidenceWarning.REUSED],
      },
    ]

    const second = await createRound(body)
    const read = await readRound(second.body.id)

    expect(second.status).toBe(201)
    expect(read.body.data.customers.blockers[0]).toMatchObject({
      readAt: '2026-11-01',
      warnings: ['reaproveitado'],
    })
  })

  it('refuses the thirteenth ad of a market and the fourth ad of a competitor', async () => {
    await expectRejected(buildBodyWithAds(13, 3), [
      ['content.ads[12]', 'TOO_MANY', 'is above the limit of 12 ads for the market brazil'],
    ])
    await expectRejected(buildBodyWithAds(12, 4), [
      ['competitors.ads[3]', 'TOO_MANY', 'is above the limit of 3 ads of tl;dv'],
    ])

    const created = await createRound(buildBodyWithAds(12, 3))

    expect(created.status).toBe(201)
  })

  it('refuses the seventh ad of a market in the second script, leaving European ads out', async () => {
    const secondScript = { scriptVersion: 2 as const, tiktokPages: buildTiktokPages() }

    await expectRejected({ ...buildBodyWithAds(7, 3), ...secondScript }, [
      ['content.ads[6]', 'TOO_MANY', 'is above the limit of 6 ads for the market brazil'],
    ])

    const created = await createRound({ ...buildBodyWithAds(6, 3), ...secondScript })

    expect(created.status).toBe(201)
  })

  it.each([
    {
      script: 'first',
      scriptVersion: undefined,
      item: 34,
      problem: 'must be at most 33, or send scriptVersion: 2 if the round followed the 51-item script',
    },
    { script: 'second', scriptVersion: 2 as const, item: 52, problem: 'must be at most 51' },
  ])(
    'refuses item $item in a round of the $script script',
    async ({ scriptVersion, item, problem }) => {
      const queries = [...buildTiktokQueries(33), { ...buildTiktokQueries(1)[0], number: item }]

      const refused = await createRound(buildTiktokRoundBody({ scriptVersion, queries }))
      const list = await listRounds()

      expect(refused.status).toBe(400)
      expect(refused.body.error.fields).toEqual([
        { field: 'queries[33].number', code: 'INVALID_FORMAT', message: `queries[33].number ${problem}` },
      ])
      expect(list.body.rounds).toEqual([])
    },
  )

  it.each([
    {
      change: 'adding the version',
      saved: undefined,
      sent: 2 as const,
      problem: 'must be left out',
    },
    { change: 'omitting the version', saved: 2 as const, sent: undefined, problem: 'must stay 2' },
  ])(
    'refuses $change of a saved round and keeps the previous body',
    async ({ saved, sent, problem }) => {
      const body = buildTiktokRoundBody({ scriptVersion: saved })
      const created = await createRound(body)

      const refused = await replaceRound(
        created.body.id,
        buildTiktokRoundBody({ scriptVersion: sent, collectedAt: '2026-12-15' }),
      )
      const read = await readRound(created.body.id)

      expectRejectionAnswer(refused, [['scriptVersion', 'RULE_BROKEN', problem]])
      expect(read.body.data).toEqual(body)
    },
  )

  it('opens a round saved before the script version without migrating it', async () => {
    const data = buildTiktokRoundBody()
    const savedAt = '2026-12-01T10:00:00.000Z'
    app.database
      .prepare(
        'INSERT INTO tiktok_rounds (id, project_id, collected_at, created_at, saved_at, data) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(UNKNOWN_ID, projectId, data.collectedAt, savedAt, savedAt, JSON.stringify(data))

    const read = await readRound(UNKNOWN_ID)

    expect(read.status).toBe(200)
    expect(read.body.total).toBe(33)
    expect(read.body.blocks.map(({ block, total }) => [block, total])).toEqual([
      ['TikTok One', 16],
      ['Biblioteca Comercial', 7],
      ['Creative Center', 6],
      ['Creator Search Insights', 4],
    ])
    expect(read.body.data).toEqual(data)
    expect(read.body.data).not.toHaveProperty('scriptVersion')
  })

  it('counts the items done of a round of the second script over 51', async () => {
    const created = await createRound(
      buildTiktokRoundBody({ scriptVersion: 2, queries: buildTiktokQueries(20) }),
    )

    const list = await listRounds()
    const read = await readRound(created.body.id)

    expect(list.body.rounds).toMatchObject([{ status: 'partial', done: 20, total: 51 }])
    expect(read.body).toMatchObject({ status: 'partial', done: 20, total: 51 })
    expect(read.body.blocks).toHaveLength(8)
  })

  function buildPagesWithPosts(posts: TiktokPost[]) {
    const videoIds = posts.map((post) => post.videoId)

    return buildTiktokPages({ posts, searches: [buildTiktokVideoSearch({ videoIds })] })
  }

  function buildBodyWithPosts(posts: TiktokPost[]) {
    return buildTiktokRoundBody({ scriptVersion: 2, tiktokPages: buildPagesWithPosts(posts) })
  }

  function buildThreePosts(): TiktokPost[] {
    const [post] = buildTiktokPages().posts
    const otherVideoIds = ['7720299344687205700', '7720299344687205701']

    return [
      post,
      ...otherVideoIds.map((videoId) => ({
        ...post,
        videoId,
        url: `https://www.tiktok.com/@${post.account}/video/${videoId}`,
      })),
    ]
  }

  it('returns the TikTok pages of the second script as they were sent', async () => {
    const body = buildTiktokRoundBody({ scriptVersion: 2 })

    const created = await createRound(body)
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(read.body.data.tiktokPages).toEqual(body.tiktokPages)
  })

  it('refuses only the post with a short link and saves the three once it is full', async () => {
    const posts = buildThreePosts()
    const withShortLink = posts.map((post, index) =>
      index === 1 ? { ...post, url: 'https://vm.tiktok.com/ZMabc123/' } : post,
    )

    await expectRejected(buildBodyWithPosts(withShortLink), [
      ['tiktokPages.posts[1].url', 'INVALID_FORMAT', 'must be the full link of the video'],
    ])

    const created = await createRound(buildBodyWithPosts(posts))
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(read.body.data.tiktokPages?.posts).toEqual(posts)
  })

  function toPastedLinks(study: TiktokPagesStudy): TiktokPagesStudy {
    const notInTheLink = { missing: 'O link colado não traz esse dado' }

    return {
      ...study,
      pages: study.pages.map(({ item, readAt }) => ({
        item,
        readAt,
        source: TiktokPageSource.PASTED_LINKS,
      })),
      posts: study.posts.map((post) => ({
        ...post,
        caption: notInTheLink,
        hashtags: [],
        theme: notInTheLink,
        format: notInTheLink,
        hook: notInTheLink,
        language: notInTheLink,
      })),
    }
  }

  async function saveAndReadNumbers(tiktokPages: TiktokPagesStudy) {
    const created = await createRound(buildTiktokRoundBody({ scriptVersion: 2, tiktokPages }))
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)

    return read.body.data.tiktokPages?.posts.map(({ videoId, views, pinned }) => ({
      videoId,
      views,
      pinned,
    }))
  }

  it('returns the same video numbers for the saved file and for the pasted links', async () => {
    const counts = [
      { views: '326', pinned: true },
      { views: '30,2 mil', pinned: false },
      { views: { missing: 'A página não mostrou o número' }, pinned: false },
    ]
    const posts = buildThreePosts().map((post, index) => ({ ...post, ...counts[index] }))
    const fromFile = buildPagesWithPosts(posts)

    const fileNumbers = await saveAndReadNumbers(fromFile)
    const pastedNumbers = await saveAndReadNumbers(toPastedLinks(fromFile))

    expect(fileNumbers).toEqual(posts.map(({ videoId }, index) => ({ videoId, ...counts[index] })))
    expect(pastedNumbers).toEqual(fileNumbers)
  })

  const [savedPost] = buildTiktokPages().posts
  const [savedProfile] = buildTiktokPages().profiles

  it.each([
    {
      flaw: 'a round of the second script without the TikTok pages',
      body: buildTiktokRoundBody({ scriptVersion: 2, tiktokPages: undefined }),
      rejection: [
        'tiktokPages',
        'RULE_BROKEN',
        'is required with scriptVersion 2, send its five lists, empty when nothing was collected',
      ],
    },
    {
      flaw: 'the TikTok pages without the script version',
      body: buildTiktokRoundBody({ tiktokPages: buildTiktokPages() }),
      rejection: [
        'tiktokPages',
        'RULE_BROKEN',
        'is only for scriptVersion 2, remove it or send scriptVersion 2',
      ],
    },
    {
      flaw: 'a link with another video number',
      body: buildTiktokRoundBody({
        scriptVersion: 2,
        tiktokPages: buildTiktokPages({
          posts: [
            { ...savedPost, url: 'https://www.tiktok.com/@tldv.io/video/7720299344687205656' },
          ],
        }),
      }),
      rejection: [
        'tiktokPages.posts[0].url',
        'INVALID_FORMAT',
        `must be the full link of the video ${savedPost.videoId}, the number in the link and in videoId must be the same`,
      ],
    },
    {
      flaw: 'a post of another account than the one in the link',
      body: buildTiktokRoundBody({
        scriptVersion: 2,
        tiktokPages: buildTiktokPages({
          posts: [{ ...savedPost, account: 'otter.ai' }],
          profiles: [],
        }),
      }),
      rejection: [
        'tiktokPages.posts[0].account',
        'INVALID_FORMAT',
        `must be ${savedPost.account}, the account in the link of the post, or the link must be of this post`,
      ],
    },
    {
      flaw: 'a video number that carries no plausible date',
      body: buildTiktokRoundBody({
        scriptVersion: 2,
        tiktokPages: buildTiktokPages({
          posts: [{ ...savedPost, videoId: '77', url: 'https://www.tiktok.com/@tldv.io/video/77' }],
          searches: [buildTiktokVideoSearch({ videoIds: ['77'] })],
          insideVideos: [],
        }),
      }),
      rejection: [
        'tiktokPages.posts[0].videoId',
        'RULE_BROKEN',
        'gives a publication date before 2016 or after the latest reading of the pages in seenIn, copy the whole number from the link again and check readAt',
      ],
    },
    {
      flaw: 'a profile account that none of the posts of its item is of',
      body: buildTiktokRoundBody({
        scriptVersion: 2,
        tiktokPages: buildTiktokPages({ profiles: [{ ...savedProfile, account: 'tldvio' }] }),
      }),
      rejection: [
        'tiktokPages.profiles[0].account',
        'RULE_BROKEN',
        `is not the account of any post seen in item ${savedProfile.item}, those posts are of @${savedPost.account}, write the account as in them or fix seenIn`,
      ],
    },
    {
      flaw: 'a video total below the posts of the account',
      body: buildTiktokRoundBody({
        scriptVersion: 2,
        tiktokPages: buildTiktokPages({ profiles: [{ ...savedProfile, videoTotal: 0 }] }),
      }),
      rejection: [
        'tiktokPages.profiles[0].videoTotal',
        'RULE_BROKEN',
        `is lower than the number of posts of this account seen in item ${savedProfile.item}, which is 1, copy the total from the profile again or leave it out`,
      ],
    },
    {
      flaw: 'a post of a brand search that does not say whether it is about the brand',
      body: buildTiktokRoundBody({
        scriptVersion: 2,
        tiktokPages: buildTiktokPages({ posts: [{ ...savedPost, brandMentions: [] }] }),
      }),
      rejection: [
        'tiktokPages.posts[0].brandMentions',
        'RULE_BROKEN',
        'must say whether the post is about tl;dv, the brand searched in item 7, with about "yes", "no" or "unknown" and the reason',
      ],
    },
    {
      flaw: 'two records of the same video',
      body: buildTiktokRoundBody({
        scriptVersion: 2,
        tiktokPages: buildTiktokPages({ posts: [savedPost, savedPost] }),
      }),
      rejection: [
        'tiktokPages.posts[1].videoId',
        'RULE_BROKEN',
        `repeats the video ${savedPost.videoId}, keep one record per video, with every item in seenIn and the views of the latest reading`,
      ],
    },
  ])('refuses $flaw and saves nothing', async ({ body, rejection }) => {
    await expectRejected(body, [rejection as ExpectedRejection])
  })

  it.each<{ flaw: string; path: BodyPath; value: unknown; field: string }>([
    {
      flaw: 'without a link',
      path: ['content', 'describedVideos', 0, 'evidence', 'url'],
      value: undefined,
      field: 'content.describedVideos[0].evidence.url',
    },
    {
      flaw: 'with numbers nobody declared',
      path: ['content', 'describedVideos', 0, 'numbers'],
      value: '10 mil visualizações',
      field: 'content.describedVideos[0].declaredBy',
    },
  ])('refuses a described video $flaw', async ({ path, value, field }) => {
    await expectRejected(changeBody(path, value), [[field, 'REQUIRED', 'is required']])
  })

  it('requires the size date only of a confirmed creator', async () => {
    const undated = changeBody(['creators', 'real', 0, 'sizeDate'], null)

    await expectRejected(undated, [['creators.real[0].sizeDate', 'REQUIRED', 'is required']])

    const created = await createRound(
      changeBody(['creators', 'real', 0, 'confirmed'], false, undated),
    )

    expect(created.status).toBe(201)
  })

  it.each([
    { example: 'an example evidence', evidence: { origin: 'example', statement: 'Ilustração' } },
    {
      example: 'an annotation marked as example',
      evidence: {
        origin: 'annotation',
        kind: 'fact',
        tool: 'Creative Center',
        queryNumber: 2,
        collectedAt: '2026-12-01',
        url: null,
        example: true,
      },
    },
  ])('refuses a conclusion with $example', async ({ evidence }) => {
    const body = changeBody(['summary', 'conclusions', 0, 'evidences', 2], {
      ...evidence,
      chapterId: TiktokChapterId.MARKET,
    })

    await expectRejected(body, [
      ['summary.conclusions[0].evidences[2]', 'RULE_BROKEN', 'is an example'],
    ])
  })

  it.each([
    { mark: 'in the vetoed group', field: 'group', value: TiktokVideoGroup.BANNED },
    {
      mark: 'carrying a veto',
      field: 'banned',
      value: { by: 'TikTok', reason: 'Propaganda enganosa', country: 'Brasil' },
    },
  ])('refuses a test inspired by a video $mark', async ({ field, value }) => {
    const vetoed = changeBody(['content', 'describedVideos', 0, field], value)
    const inspiration = ['opportunities', 'tests', 0, 'inspiredByIds']

    await expectRejected(changeBody(inspiration, ['video-1'], vetoed), [
      [
        'opportunities.tests[0].inspiredByIds[0]',
        'RULE_BROKEN',
        'points to the vetoed video video-1',
      ],
    ])
  })

  it('saves a test inspired by a saved post and returns the id it cites', async () => {
    const [{ videoId }] = buildTiktokPages().posts
    const body = changeBody(
      ['opportunities', 'tests', 0, 'inspiredByIds'],
      [videoId],
      buildTiktokRoundBody({ scriptVersion: 2 }),
    )

    const created = await createRound(body)
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(read.body.data.opportunities.tests[0].inspiredByIds).toEqual([videoId])
  })

  it.each<{ path: BodyPath; field: string }>([
    {
      path: ['opportunities', 'tests', 0, 'inspiredByIds', 0],
      field: 'opportunities.tests[0].inspiredByIds[0]',
    },
    {
      path: ['opportunities', 'formats', 0, 'conclusionId'],
      field: 'opportunities.formats[0].conclusionId',
    },
    {
      path: ['opportunities', 'creatorsToContact', 0, 'conclusionId'],
      field: 'opportunities.creatorsToContact[0].conclusionId',
    },
    {
      path: ['opportunities', 'gaps', 0, 'crossReadingId'],
      field: 'opportunities.gaps[0].crossReadingId',
    },
    {
      path: ['opportunities', 'tests', 0, 'from', 'id'],
      field: 'opportunities.tests[0].from.id',
    },
  ])('refuses an id that does not exist in $field', async ({ path, field }) => {
    await expectRejected(changeBody(path, 'missing-id'), [
      [field, 'RULE_BROKEN', 'points to missing-id, which does not exist in this round'],
    ])
  })
})
