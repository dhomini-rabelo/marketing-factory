import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { XRoundHttp } from '@infra/http/presenters/x-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  approveCompetitors,
  buildXCompetitorPath,
  clearXData,
  createProject,
  openXRound,
} from '@infra/http/__tests__/utils/x-api'
import {
  MENTION_URL,
  REPRESENTATIVE_POST_URL,
  VIDEO_POST_URL,
  buildXFilledCompetitor,
  buildXSynthesis,
} from '@infra/http/__tests__/utils/x-document-payloads'
import { saveXDocuments } from '@infra/http/__tests__/utils/x-save'

describe('x synthesis errors', () => {
  let app: TestApp
  let round: { id: string; path: string }

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    clearXData(app)
    const projectId = await createProject(app.baseUrl)
    await approveCompetitors(app.baseUrl, projectId)
    round = await openXRound(app.baseUrl, projectId)
    await saveXDocuments(app.baseUrl, round.path)
  })

  function send<Body = ErrorBody>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  async function readRound() {
    return (await send<XRoundHttp>('GET', round.path)).body
  }

  async function expectRefusal(body: unknown, fields: string[][]) {
    const { synthesis: saved } = await readRound()

    const refused = await send('PUT', `${round.path}/synthesis`, body)

    expect([refused.status, refused.body.error.code]).toEqual([400, 'VALIDATION_ERROR'])
    expect(refused.body.error.fields?.map(({ field, code }) => [field, code])).toEqual(fields)
    expect(saved).not.toBeNull()
    expect((await readRound()).synthesis).toEqual(saved)
  }

  it('refuses a third conclusion in the same chapter', async () => {
    const document = buildXSynthesis()
    const [conclusion] = document.conclusions

    await expectRefusal({ ...document, conclusions: [conclusion, conclusion, conclusion] }, [
      ['conclusions[2].chapter', 'TOO_MANY_ITEMS'],
    ])
  })

  it('refuses a public quote whose author declared an interest', async () => {
    const competitor = buildXFilledCompetitor((await readRound()).period)
    const saved = await send('PUT', buildXCompetitorPath(round.path, 'tl;dv'), {
      ...competitor,
      mentions: competitor.mentions.map((mention) => ({
        ...mention,
        speaker: { ...mention.speaker, interest: 'affiliate', evidence: 'Usa link de afiliado' },
      })),
    })

    expect(saved.status).toBe(200)
    await expectRefusal(buildXSynthesis(), [['publicQuotes[0]', 'UNKNOWN_REFERENCE']])
  })

  it('accepts person and category proofs only under their own kind', async () => {
    const document = buildXSynthesis()
    const [conclusion] = document.conclusions

    await expectRefusal(
      {
        ...document,
        conclusions: [
          {
            ...conclusion,
            evidence: [
              { kind: 'post', url: REPRESENTATIVE_POST_URL },
              { kind: 'person_post', url: VIDEO_POST_URL },
              { kind: 'category_post', url: MENTION_URL },
            ],
          },
        ],
      },
      [0, 1, 2].map((index) => [`conclusions[0].evidence[${index}].url`, 'UNKNOWN_REFERENCE']),
    )
    expect((await readRound()).synthesis?.conclusions.flatMap((item) => item.evidence)).toEqual(
      expect.arrayContaining([
        { kind: 'person_post', url: REPRESENTATIVE_POST_URL },
        { kind: 'category_post', url: expect.stringContaining('https://x.com/i/status/') },
      ]),
    )
  })
})
