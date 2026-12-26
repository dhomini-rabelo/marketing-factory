import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import {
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
const PAGES_PER_SESSION = 30

const pagesOver = { part: 'hashtags', reason: 'limite de páginas atingido' }

function makeFullPages() {
  return Array.from({ length: PAGES_PER_SESSION }, (_, index) => makePage(index + 1))
}

describe('instagram collection completion', () => {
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

  it('stays partial with the saved batches when the 120 pages run out', async () => {
    const target = await openInstagramTarget(app)
    const firstBatch = makeSessionBlock(1, {
      pages: makeFullPages(),
      records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
    })

    await sendSessionBlock(target, firstBatch)
    for (const session of [2, 3, 4]) {
      await sendSessionBlock(
        target,
        makeSessionBlock(session, { pages: makeFullPages(), missing: [pagesOver] }),
      )
    }
    const atLimit = await readProgress(target)
    const beyond = await sendSessionBlock(
      target,
      makeSessionBlock(5, {
        records: [makeLinkRecord(SECOND_CODE, { position: 2 })],
        missing: [pagesOver],
      }),
    )
    const overLimit = await readProgress(target)
    const links = await readCollectedLinks(target)

    expect(atLimit.body.status).toBe('partial')
    expect(atLimit.body.pages.grok).toEqual({ used: 120, limit: 120 })
    expect(atLimit.body.steps[0]).toEqual({
      step: 1,
      status: 'done',
      sessions: 4,
      missing: [pagesOver],
    })
    expect(beyond.status).toBe(201)
    expect(overLimit.body.pages.grok).toEqual({ used: 121, limit: 120 })
    expect(overLimit.body.status).toBe('partial')
    expect(links.body.links.map((link) => link.code)).toEqual([FIRST_CODE, SECOND_CODE])
  })

  it('stays partial with the saved batches when the reading stops in the middle', async () => {
    const target = await openInstagramTarget(app)
    const stopped = [{ part: 'marcações', reason: 'a leitura parou no meio' }]

    await sendSessionBlock(
      target,
      makeSessionBlock(1, {
        records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
        missing: stopped,
      }),
    )
    const progress = await readProgress(target)
    const links = await readCollectedLinks(target)

    expect(progress.body.status).toBe('partial')
    expect(progress.body.steps[0]).toEqual({
      step: 1,
      status: 'half',
      sessions: 1,
      missing: stopped,
    })
    expect(links.body.links.map((link) => link.code)).toEqual([FIRST_CODE])
    expect(links.body.hashtags).toHaveLength(1)
  })
})
