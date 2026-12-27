import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { readPostCode } from '@domain/competitor-analysis/application/utils/read-post-code'
import type { InstagramCreatorListItemHttp } from '@infra/http/presenters/instagram-creator-presenter'
import { instagramSessionBlockSchema } from '@infra/http/routes/instagram/session-block-schema'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  InstagramTarget,
  openInstagramTarget,
  resetInstagramData,
  sendCreator,
} from '@infra/http/__tests__/utils/instagram-client'
import {
  buildInstagramCreatorExample,
  buildInstagramGrokCreatorExample,
} from '../../../websites/web/src/layout/utils/prompts/instagram-creator-example'
import { buildInstagramSessionExample } from '../../../websites/web/src/layout/utils/prompts/instagram-session-example'

describe('instagram prompt example', () => {
  it('is accepted by the session route schema', () => {
    const example = buildInstagramSessionExample({
      collectionStartedAt: '2026-01-02',
      session: 3,
      firstPage: 48,
    })

    const block = instagramSessionBlockSchema.parse(example)

    expect(block.records).toHaveLength(example.recordCount)
    expect(block.recordCount).toBe(example.recordCount)
    expect(block.end).toBe(true)
  })

  it('has only links that the domain does not read as a post', () => {
    const example = buildInstagramSessionExample({
      collectionStartedAt: '2026-01-02',
      session: 3,
      firstPage: 48,
    })

    const links = example.records.flatMap((record) => ('link' in record ? [record.link] : []))

    expect(links).toHaveLength(2)
    expect(links.map((link) => readPostCode(String(link)))).toEqual([null, null])
  })
})

describe('instagram grok prompt creator example sent to the api', () => {
  const handle = 'criador_de_exemplo'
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

  function listCreators() {
    return sendJson<{ creators: InstagramCreatorListItemHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${target.projectId}/channels/instagram/collections/${target.collectionId}/creators`,
    })
  }

  it('creates the creator', async () => {
    const example = buildInstagramGrokCreatorExample({ readDate: '2026-01-02' })

    const response = await sendCreator(target, handle, example)

    expect(response.status).toBe(201)
  })

  it('is completed later by the claude example without losing what grok saw', async () => {
    const seen = buildInstagramGrokCreatorExample({ readDate: '2026-01-02' })
    const completion = buildInstagramCreatorExample({ readDate: '2026-01-05' })
    await sendCreator(target, handle, seen)

    const response = await sendCreator(target, handle, completion)
    const listed = await listCreators()

    expect(response.status).toBe(200)
    expect(listed.body.creators).toHaveLength(1)
    expect(listed.body.creators[0]).toMatchObject({
      language: 'pt',
      accountType: completion.accountType,
      area: completion.area,
      areaDetail: completion.areaDetail,
      audience: completion.audience,
      followers: { value: completion.followers.value },
      profileUnavailable: false,
      hasPartnershipNotice: true,
      foundThrough: [{ source: 'atadereuniao', foundAt: '2026-01-02T12:00:00.000Z' }],
      connections: [{ kind: 'paid-partnership' }, { kind: 'tag' }],
    })
    expect(listed.body.creators[0]?.foundThrough).toHaveLength(1)
    expect(listed.body.creators[0]?.connections).toHaveLength(2)
    for (const field of Object.keys(seen.notMeasured)) {
      expect(listed.body.creators[0]?.notMeasured).not.toHaveProperty(field)
    }
  })
})
