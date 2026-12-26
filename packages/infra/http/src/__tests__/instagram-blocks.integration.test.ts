import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import {
  INSTAGRAM_HASHTAG,
  makeHashtagRecord,
  makeLinkRecord,
  makePage,
  makeSessionBlock,
  openInstagramTarget,
  readCollectedLinks,
  readProgress,
  resetInstagramData,
  sendSessionBlock,
} from '@infra/http/__tests__/utils/instagram-client'

const FIRST_CODE = 'DgFw8w-xrJD'
const SECOND_CODE = 'DY5X72kxE-4'

const creatorTabLink = {
  origin: 'video-tab',
  source: 'ana.produtiva',
  videoTabViews: 1200,
}

const creatorProfile = {
  type: 'profile',
  handle: 'ana.produtiva',
  language: 'pt',
  followers: 5000,
  followersReadAt: '2026-12-26',
  followersSource: 'https://www.instagram.com/ana.produtiva/',
}

function makeFourSessions() {
  return [
    makeSessionBlock(1, {
      pages: [makePage(1), makePage(2)],
      records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
      missing: [{ part: 'marcações', reason: 'a sessão acabou antes' }],
    }),
    makeSessionBlock(2, {
      records: [creatorProfile, makeLinkRecord(SECOND_CODE, creatorTabLink)],
      notMeasured: [{ item: 'link 3', reason: 'não abriu' }],
    }),
    makeSessionBlock(3, {
      records: [makeLinkRecord(SECOND_CODE, { origin: 'tagged', source: 'otter.ai' })],
      notice: 'Aguarde alguns minutos',
    }),
    makeSessionBlock(4, {
      records: [
        { ...creatorProfile, followers: 5100, followersReadAt: '2026-12-27' },
        makeLinkRecord(SECOND_CODE, { ...creatorTabLink, videoTabViews: 1500 }),
      ],
      missing: [{ part: 'hashtags', reason: 'faltam duas' }],
    }),
  ]
}

describe('instagram session blocks', () => {
  let app: TestApp

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(() => {
    resetInstagramData(app)
  })

  it('records the same collection from pasted blocks as from the direct delivery', async () => {
    const direct = await openInstagramTarget(app)
    const pasted = await openInstagramTarget(app)
    const [first, second, third, fourth] = makeFourSessions()

    for (const block of [first, second, third, fourth]) {
      await sendSessionBlock(direct, block)
    }
    for (const block of [second, fourth, first, third]) {
      await sendSessionBlock(pasted, block)
    }
    const directLinks = await readCollectedLinks(direct)
    const pastedLinks = await readCollectedLinks(pasted)
    const directProgress = await readProgress(direct)
    const pastedProgress = await readProgress(pasted)

    expect(directLinks.status).toBe(200)
    expect(directLinks.body.links).toHaveLength(3)
    expect(directLinks.body.profiles).toMatchObject([{ followers: 5100 }])
    expect(pastedLinks.body).toEqual(directLinks.body)
    expect(directProgress.body.pages.grok).toEqual({ used: 5, limit: 120 })
    expect(pastedProgress.body.pages).toEqual(directProgress.body.pages)
    expect(pastedProgress.body.steps).toEqual(directProgress.body.steps)
  })

  it('refuses a cut block and a block of another step or collection without recording', async () => {
    const target = await openInstagramTarget(app)
    const block = makeSessionBlock(1, {
      records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
    })
    const path = { step: 1, number: 1 }

    const cut = await sendSessionBlock<ErrorBody>(target, {
      ...block,
      records: block.records.slice(0, 1),
    })
    const unmarkedBlock = { ...block }
    Reflect.deleteProperty(unmarkedBlock, 'recordCount')
    Reflect.deleteProperty(unmarkedBlock, 'end')
    const unmarked = await sendSessionBlock<ErrorBody>(target, unmarkedBlock)
    const otherStep = await sendSessionBlock<ErrorBody>(target, { ...block, step: 2 }, path)
    const otherCollection = await sendSessionBlock<ErrorBody>(target, {
      ...block,
      collectionStartedAt: '2026-12-01',
    })
    const links = await readCollectedLinks(target)
    const progress = await readProgress(target)

    expect(cut.status).toBe(400)
    expect(cut.body.error).toMatchObject({
      code: 'INSTAGRAM_BLOCK_TRUNCATED',
      message:
        'The block is incomplete, send it again with every record, its recordCount and the end mark',
      declared: 2,
      received: 1,
    })
    expect(unmarked.status).toBe(400)
    expect(unmarked.body.error).toMatchObject({
      code: 'INSTAGRAM_BLOCK_TRUNCATED',
      declared: null,
      received: 2,
    })
    expect([otherStep.status, otherCollection.status]).toEqual([409, 409])
    for (const refused of [otherStep, otherCollection]) {
      expect(refused.body.error).toEqual({
        code: 'INSTAGRAM_BLOCK_MISMATCH',
        message:
          'The block belongs to another step, session or collection date than the one it was sent to',
      })
    }
    expect(links.body).toMatchObject({ links: [], hashtags: [] })
    expect(progress.body.pages.grok.used).toBe(0)
    expect(progress.body.steps[0]).toMatchObject({ status: 'not-started', sessions: 0 })
  })

  it('does not duplicate items or pages when the same block is pasted again', async () => {
    const target = await openInstagramTarget(app)
    const block = makeSessionBlock(1, {
      pages: [makePage(1), makePage(2)],
      records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
    })

    const first = await sendSessionBlock(target, block)
    const linksBefore = await readCollectedLinks(target)
    const repeated = await sendSessionBlock(target, block)
    const linksAfter = await readCollectedLinks(target)
    const progress = await readProgress(target)

    expect([first.status, repeated.status]).toEqual([201, 200])
    expect(repeated.body).toEqual(first.body)
    expect(linksAfter.body).toEqual(linksBefore.body)
    expect(linksAfter.body.links).toHaveLength(1)
    expect(linksAfter.body.hashtags).toHaveLength(1)
    expect(progress.body.pages.grok.used).toBe(2)
    expect(progress.body.steps[0].sessions).toBe(1)
  })

  it('refuses a block that changes a saved part and keeps what was recorded', async () => {
    const target = await openInstagramTarget(app)
    await sendSessionBlock(
      target,
      makeSessionBlock(1, { records: [makeLinkRecord(FIRST_CODE, { format: 'video' })] }),
    )
    const linksBefore = await readCollectedLinks(target)

    const refused = await sendSessionBlock<ErrorBody>(
      target,
      makeSessionBlock(1, { records: [makeLinkRecord(FIRST_CODE, { format: 'carousel' })] }),
    )
    const linksAfter = await readCollectedLinks(target)

    expect(refused.status).toBe(409)
    expect(refused.body.error.code).toBe('INSTAGRAM_PART_ALREADY_SAVED')
    expect(refused.body.error.fields?.[0].field).toBe('records[0].format')
    expect(linksAfter.body).toEqual(linksBefore.body)
  })

  it('takes the date of the first block after a reading of external pages', async () => {
    const target = await openInstagramTarget(app, 'external-pages')
    const collectionStartedAt = '2026-12-28'

    const first = await sendSessionBlock(
      target,
      makeSessionBlock(1, { collectionStartedAt, records: [makeLinkRecord(FIRST_CODE)] }),
    )
    const second = await sendSessionBlock(
      target,
      makeSessionBlock(2, { collectionStartedAt, records: [makeLinkRecord(SECOND_CODE)] }),
    )
    const third = await sendSessionBlock<ErrorBody>(
      target,
      makeSessionBlock(3, { collectionStartedAt: '2026-12-29' }),
    )
    const links = await readCollectedLinks(target)

    expect([first.status, second.status, third.status]).toEqual([201, 201, 409])
    expect(third.body.error.code).toBe('INSTAGRAM_BLOCK_MISMATCH')
    expect(links.body.links.map((link) => link.code).sort()).toEqual(
      [FIRST_CODE, SECOND_CODE].sort(),
    )
  })

  it('accepts a block with an unreadable link and gives it back with the reason', async () => {
    const target = await openInstagramTarget(app)
    const unreadable = { item: 'https://www.instagram.com/reel/abc', reason: 'link cortado' }

    const saved = await sendSessionBlock(
      target,
      makeSessionBlock(1, {
        records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
        notMeasured: [unreadable],
      }),
    )
    const links = await readCollectedLinks(target)

    expect(saved.status).toBe(201)
    expect(saved.body.recordCount).toBe(2)
    expect(links.body.links).toMatchObject([{ code: FIRST_CODE, source: INSTAGRAM_HASHTAG }])
    expect(links.body.notMeasured).toEqual([{ step: 1, session: 1, ...unreadable }])
  })

  it('keeps the newer notice, missing parts and total when an older version arrives', async () => {
    const target = await openInstagramTarget(app)
    const newer = makeSessionBlock(1, {
      readAt: '2026-12-26T15:00:00.000Z',
      records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
      notice: 'Aguarde alguns minutos',
      missing: [{ part: 'marcações', reason: 'o Instagram pediu para esperar' }],
    })
    const older = makeSessionBlock(1, {
      readAt: '2026-12-26T11:00:00.000Z',
      records: [makeHashtagRecord()],
      notice: null,
      missing: [{ part: 'perfis', reason: 'a sessão ainda não tinha chegado lá' }],
    })

    await sendSessionBlock(target, newer)
    const late = await sendSessionBlock(target, older)
    const progress = await readProgress(target)

    expect(late.status).toBe(200)
    expect(late.body).toMatchObject({
      latestReadAt: newer.readAt,
      notice: newer.notice,
      recordCount: 2,
    })
    expect(progress.body.steps[0].missing).toEqual(newer.missing)
  })
})
