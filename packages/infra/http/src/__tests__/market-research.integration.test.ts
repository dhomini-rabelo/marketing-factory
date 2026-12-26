import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import {
  BAKERY_COMPETITORS,
  makeMarketResearchChapters,
  portugal,
} from '@domain/competitor-analysis/application/__tests__/factories/market-research'
import { SqliteCompetitorRepository } from '@infra/db'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type {
  MarketResearchHttp,
  SavedMarketResearchChapterHttp,
} from '@infra/http/presenters/market-research-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const bakery = {
  name: 'Padaria da Praça',
  platform: 'web',
  phase: 'no_customers',
  description: 'Padaria de bairro em Portugal',
}

describe('market research routes', () => {
  const chapters = makeMarketResearchChapters()
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM market_research_chapters')
    projectId = (await request<ProjectHttp>('POST', '/projects', bakery)).body.id
    await new SqliteCompetitorRepository(app.database).replaceList({
      projectId: createID(projectId),
      competitors: BAKERY_COMPETITORS.map((name) =>
        makeCompetitor({ name, projectId: createID(projectId) }),
      ),
    })
  })

  function request<Body>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  function save<Body = SavedMarketResearchChapterHttp>(
    chapterId: string,
    overrides: Record<string, unknown> = {},
    id = projectId,
  ) {
    return request<Body>('PUT', `/projects/${id}/market-research/chapters/${chapterId}`, {
      researchedAt: '2026-12-20',
      homeMarket: portugal,
      data: chapters[chapterId as keyof typeof chapters],
      ...overrides,
    })
  }

  function read<Body = MarketResearchHttp>(id = projectId) {
    return request<Body>('GET', `/projects/${id}/market-research`)
  }

  it('creates the four chapters and reads them back', async () => {
    const statuses = []
    for (const chapterId of ['market', 'customers', 'competitors', 'summary']) {
      statuses.push((await save(chapterId)).status)
    }
    const response = await read()

    expect(statuses).toEqual([201, 201, 201, 201])
    expect(response.status).toBe(200)
    expect(response.body.homeMarket).toEqual(portugal)
    expect(response.body.chapters.summary?.data).toEqual(chapters.summary)
    expect(response.body.chapters.competitors?.data).toEqual(chapters.competitors)
  })

  it('replaces a chapter with 200 and leaves the missing ones as null', async () => {
    await save('market')
    const second = await save('market', { researchedAt: '2026-12-22' })
    const response = await read()

    expect(second.status).toBe(200)
    expect(second.body.chapterId).toBe('market')
    expect(response.body.chapters.market?.researchedAt).toBe('2026-12-22')
    expect(response.body.chapters.customers).toBeNull()
  })

  it('answers 404 while there is no chapter', async () => {
    const response = await read<ErrorBody>()

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('MARKET_RESEARCH_NOT_FOUND')
  })

  it('answers 404 for an unknown project on both routes', async () => {
    const saved = await save<ErrorBody>('market', {}, 'missing')
    const invalid = await save<ErrorBody>('market', { data: {} }, 'missing')
    const found = await read<ErrorBody>('missing')

    expect([saved, invalid, found].map((response) => response.body.error.code)).toEqual([
      'PROJECT_NOT_FOUND',
      'PROJECT_NOT_FOUND',
      'PROJECT_NOT_FOUND',
    ])
    expect([saved.status, invalid.status, found.status]).toEqual([404, 404, 404])
  })

  it('says which fields of an invalid chapter are wrong and why', async () => {
    await save('competitors')
    const response = await save<ErrorBody>('competitors', {
      data: { ...chapters.competitors, ownChannelUse: [], promises: undefined },
    })

    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('VALIDATION_ERROR')
    expect(response.body.error.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'data.ownChannelUse', code: 'UNRECOGNIZED_KEYS' }),
        expect.objectContaining({
          field: 'data.promises',
          message: expect.stringContaining('expected array'),
        }),
      ]),
    )
    expect((await read()).body.chapters.competitors?.data).toEqual(chapters.competitors)
  })

  it('lists the accepted options of a wrong value', async () => {
    const response = await save<ErrorBody>('market', {
      data: { ...chapters.market, opening: { ...chapters.market.opening, certainty: 'sure' } },
    })

    expect(response.body.error.fields?.[0].field).toBe('data.opening.certainty')
    expect(response.body.error.fields?.[0].message).toContain('"high"|"medium"|"low"')
  })

  it('refuses an unknown chapter listing the four chapters', async () => {
    const response = await save<ErrorBody>('channel', { data: {} })

    expect(response.status).toBe(400)
    expect(response.body.error.fields?.[0].message).toContain('"summary"|"market"|"customers"|"competitors"')
  })

  it('refuses the summary before the other chapters', async () => {
    await save('market')
    const response = await save<ErrorBody>('summary')

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('MARKET_RESEARCH_CHAPTERS_MISSING')
    expect(response.body.error.message).toContain('customers, competitors')
  })

  it('refuses a different home market and shows the saved one', async () => {
    await save('market')
    const response = await save<ErrorBody>('customers', {
      homeMarket: { name: 'Brasil', language: 'pt-BR', currency: 'BRL' },
    })

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('MARKET_RESEARCH_HOME_MARKET_MISMATCH')
    expect(response.body.error.message).toContain(JSON.stringify(portugal))
  })

  it('corrects the home market of the only saved chapter', async () => {
    await save('market', { homeMarket: { ...portugal, currency: 'BRL' } })
    const response = await save('market')

    expect(response.status).toBe(200)
    expect((await read()).body.homeMarket).toEqual(portugal)
  })

  it('refuses to replace a chapter with a home market that differs from the others', async () => {
    await save('market')
    await save('customers')
    const response = await save<ErrorBody>('customers', {
      homeMarket: { ...portugal, currency: 'BRL' },
    })

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('MARKET_RESEARCH_HOME_MARKET_MISMATCH')
    expect((await read()).body.homeMarket).toEqual(portugal)
  })

  it('refuses a brand outside the competitors naming it and the known ones', async () => {
    const data = structuredClone(chapters.competitors)
    data.profiles[0].brand = 'Pão Desconhecido'
    const response = await save<ErrorBody>('competitors', { data })

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('COMPETITOR_NOT_FOUND')
    expect(response.body.error.message).toContain('Pão Desconhecido')
    expect(response.body.error.message).toContain('Padaria Ribeiro, Forno do Bairro')
  })
})
