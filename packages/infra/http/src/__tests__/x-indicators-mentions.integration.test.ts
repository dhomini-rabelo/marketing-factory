import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { XCompetitorDocument, XMention } from '@domain/competitor-analysis'
import type {
  XIndicatorsHttp,
  XRoundListHttp,
} from '@infra/http/presenters/x-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  approveCompetitors,
  clearXData,
  createProject,
  openXRound,
} from '@infra/http/__tests__/utils/x-api'

const NAME = 'tl;dv'

const storedDocument = readFileSync(
  new URL('./fixtures/x-tldv-partial.json', import.meta.url),
  'utf8',
)

describe('x mention indicators of a partial collection saved in the old format', () => {
  let app: TestApp
  let roundId: string
  let roundPath: string
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    clearXData(app)
    projectId = await createProject(app.baseUrl)
    await approveCompetitors(app.baseUrl, projectId)
    const round = await openXRound(app.baseUrl, projectId)
    roundId = round.id
    roundPath = round.path
  })

  function store(data: string) {
    app.database
      .prepare(
        'INSERT INTO x_round_competitors (id, round_id, normalized_name, name, data, saved_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run('tldv-old', roundId, NAME, NAME, data, '2026-12-26T18:05:41.710Z')
  }

  async function readIndicators() {
    const { status, body } = await sendJson<XIndicatorsHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `${roundPath}/indicators`,
    })

    expect(status).toBe(200)

    return {
      ...body,
      find: (key: string) =>
        body.indicators.find(
          (indicator) => indicator.key === `competitor/${encodeURIComponent(NAME)}/${key}`,
        ),
      countGroup: (group: string) =>
        body.mentions.filter((mention) => mention.group === group).length,
    }
  }

  it('puts each of the 36 mentions in one group', async () => {
    store(storedDocument)

    const { mentions, countGroup, find } = await readIndicators()

    expect(mentions).toHaveLength(36)
    expect(mentions.every((mention) => mention.competitor === NAME)).toBe(true)
    const expected = {
      complaints: 7,
      switches: 0,
      comparisons: 12,
      requests: 3,
      praise: 7,
      only_mentions: 7,
    }
    for (const [group, count] of Object.entries(expected)) {
      expect(countGroup(group)).toBe(count)
      expect(find(`mentions/group/${group}`)?.value).toBe(group === 'switches' ? null : count)
    }
  })

  it('shows nothing, instead of zero, for the stages the old collection did not run', async () => {
    store(storedDocument)

    const { find, indicators } = await readIndicators()

    for (const key of [
      'mentions/interest/ad',
      'mentions/relation/customer',
      'mentions/brandResponse/replied',
      'mentions/switch/switched',
      'mentions/replyRate/all',
      'mentions/replyRate/complaints',
      'people/active',
    ]) {
      expect(find(key)).toMatchObject({ value: null, note: 'not_calculated' })
    }
    const months = indicators.filter((indicator) => indicator.key.includes('/mentions/month/'))
    expect(months.reduce((total, month) => total + (month.value ?? 0), 0)).toBe(36)
  })

  it('moves a mention with a switch to switches, unless its signal is a complaint', async () => {
    const document: XCompetitorDocument = JSON.parse(storedDocument)
    const withSwitch = ['1107', '4011']
    const mentions = document.mentions.map((mention): XMention => {
      if (!withSwitch.some((suffix) => mention.url.endsWith(suffix))) {
        return mention
      }

      return {
        ...mention,
        switch: { from: NAME, to: null, reason: null, status: 'threatens' as never },
      }
    })
    store(JSON.stringify({ ...document, mentions }))

    const result = await readIndicators()
    const findGroup = (suffix: string) =>
      result.mentions.find((mention) => mention.url.endsWith(suffix))?.group

    expect(findGroup('1107')).toBe('switches')
    expect(findGroup('4011')).toBe('complaints')
    expect(result.countGroup('switches')).toBe(1)
    expect(result.countGroup('complaints')).toBe(6)
  })

  it('tells the collector which format the API accepts', async () => {
    const { body } = await sendJson<XRoundListHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/channels/x/rounds`,
    })

    expect(body.collectionFormat).toBe(2)
    expect(body.rounds).toHaveLength(1)
  })
})
