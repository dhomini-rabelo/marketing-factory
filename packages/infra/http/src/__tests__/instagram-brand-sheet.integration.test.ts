import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { InstagramBrandSheetHttp } from '@infra/http/presenters/instagram-brand-sheet-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  InstagramTarget,
  openInstagramTarget,
  resetInstagramData,
  sendExternalPage,
} from '@infra/http/__tests__/utils/instagram-client'

const URL_OF_PRICING = 'https://otter.example/pricing'

describe('instagram brand sheet', () => {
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

  function readSheet<Body = InstagramBrandSheetHttp>(competitorId: string) {
    return sendJson<Body>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${target.projectId}/channels/instagram/collections/${target.collectionId}/competitors/${encodeURIComponent(competitorId)}/sheet`,
    })
  }

  async function readCompetitorId() {
    const response = await sendJson<{ competitors: { id: string }[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${target.projectId}/competitors`,
    })

    return response.body.competitors[0].id
  }

  it('answers the sheet with the outside fact of the brand', async () => {
    const competitorId = await readCompetitorId()
    await sendExternalPage(target, {
      url: URL_OF_PRICING,
      readAt: '2026-12-26T15:00:00-03:00',
      kind: 'brand-site',
      publisher: 'Otter.ai',
      facts: [
        {
          id: 'otter-price',
          statement: 'The paid plan starts at 8 dollars',
          excerpt: '$8.33 per user per month',
          excerptKind: 'quote',
          figure: '$8.33',
          sample: null,
          publishedAt: null,
          market: null,
          isSelfDeclared: true,
          questionIds: ['3.1'],
          brand: { competitorId, fields: ['price'] },
        },
      ],
      notMeasured: {
        'facts.otter-price.sample': 'the page does not say',
        'facts.otter-price.publishedAt': 'the page does not say',
        'facts.otter-price.market': 'the page does not say',
      },
    })

    const response = await readSheet(competitorId)

    expect(response.status).toBe(200)
    expect(response.body.outside).toHaveLength(9)
    expect(response.body.outside[1]).toEqual({
      field: 'price',
      statement: 'The paid plan starts at 8 dollars',
      figure: '$8.33',
      url: URL_OF_PRICING,
      readAt: '2026-12-26T18:00:00.000Z',
      reason: null,
    })
    expect(response.body.followers.reason).toBe('o perfil não foi gravado nesta coleta')
  })

  it('answers 404 for a competitor that is not of the project', async () => {
    const response = await readSheet<ErrorBody>('unknown')

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('COMPETITOR_NOT_FOUND')
  })
})
