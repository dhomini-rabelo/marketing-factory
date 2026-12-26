import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { LinkedinAnalysisHttp } from '@infra/http/presenters/linkedin-analysis-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const REAL_BODY_MIN_BYTES = 35_000
const ONE_MEGABYTE = 1024 * 1024

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

function buildEvidence(position: number) {
  return {
    statement: `Post com ${position * 10} comentários e abertura em pergunta`,
    ref: `P${position}`,
    url: `https://www.linkedin.com/feed/update/urn:li:activity:73${position}0000000000000/`,
    competitor: 'Alfa Pesquisa',
  }
}

function buildLongText(length: number) {
  return 'análise de conteúdo '.repeat(Math.ceil(length / 20)).slice(0, length)
}

function buildBlocks(count: number) {
  return Array.from({ length: count }, (_, position) => {
    if (position % 3 === 0) {
      return {
        type: 'finding',
        kind: 'fact',
        text: buildLongText(500),
        evidences: [buildEvidence(position), buildEvidence(position + 1)],
      }
    }

    if (position % 3 === 1) {
      return {
        type: 'table',
        caption: 'Formatos por posts',
        columns: ['Formato', 'Posts', 'Mediana de comentários', 'Observação'],
        rows: Array.from({ length: 8 }, (_, row) => [
          `Formato ${row}`,
          String(row * 3),
          String(row * 7),
          buildLongText(60),
        ]),
      }
    }

    return { type: 'note', text: buildLongText(400) }
  })
}

function buildAnalysis(overrides: Record<string, unknown> = {}) {
  return {
    schema: 'linkedin-analysis/1',
    analyzedAt: '2026-12-25T10:00:00-03:00',
    collectedAt: '2026-12-24T15:20:00-03:00',
    collectionFolder: 'coletas/2026-12-24-2',
    competitors: ['Alfa Pesquisa'],
    missingCompetitors: ['Beta Insights'],
    opening: {
      question: 'O que a amostra sustenta e o que não?',
      answer: 'Carrosséis lideram em comentários na amostra lida.',
      certainty: 'média',
      certaintyReason: 'Uma página e 31 posts',
      unknowns: [{ item: 'Receita da newsletter', searchedIn: 'Posts e página' }],
    },
    conclusions: [
      {
        text: 'Carrosséis têm mais comentários',
        kind: 'fact',
        certainty: 'alta',
        evidences: [buildEvidence(1)],
      },
    ],
    base: {
      files: [{ name: 'alfa.json', use: 'Posts da página' }],
      samples: [{ competitor: 'Alfa Pesquisa', rows: [{ label: 'Posts', value: '31' }] }],
    },
    competitorReports: [
      {
        competitor: 'Alfa Pesquisa',
        sections: [{ id: 'identity', title: 'Identidade', blocks: buildBlocks(3) }],
      },
    ],
    crossCompetitor: { status: 'not_possible', blocks: [{ type: 'note', text: 'Só um concorrente' }] },
    recommendation: {
      intro: 'Testar carrosséis',
      items: [
        {
          title: 'Carrossel semanal',
          kind: 'hypothesis',
          text: 'Publicar um carrossel por semana',
          evidence: 'P1 teve 31 comentários',
          test: 'Quatro semanas',
        },
      ],
    },
    confidence: {
      rows: [{ claim: 'Carrosséis lideram', sample: '31 posts', level: 'média', reason: 'Amostra curta' }],
      nullFields: 'Reações vieram null',
      divergences: ['Contagem difere do cabeçalho'],
    },
    missing: [{ title: 'Segunda página', text: 'Coletar Beta', answers: 'Comparação' }],
    assumptions: ['Janela de 90 dias'],
    ...overrides,
  }
}

function buildRealSizeAnalysis() {
  const sections = ['Identidade', 'Pilares e temas', 'Formatos', 'Voz', 'Ritmo', 'Engajamento'].map(
    (title, position) => ({ id: `section-${position}`, title, blocks: buildBlocks(9) }),
  )

  return buildAnalysis({ competitorReports: [{ competitor: 'Alfa Pesquisa', sections }] })
}

describe('linkedin analysis routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec(
      'DELETE FROM linkedin_analyses; DELETE FROM linkedin_competitors; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects',
    )
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })
    projectId = project.body.id
  })

  function path(id = projectId) {
    return `/projects/${id}/channels/linkedin/analysis`
  }

  function put(body: unknown, id?: string) {
    return sendJson<LinkedinAnalysisHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: path(id),
      body,
    })
  }

  function get(id?: string) {
    return sendJson<LinkedinAnalysisHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: path(id),
    })
  }

  it('answers 404 before the first save, 201 on create and 200 on read with the saved body', async () => {
    const before = await get()
    expect(before.status).toBe(404)
    expect(before.body.error.code).toBe('LINKEDIN_ANALYSIS_NOT_FOUND')

    const body = buildAnalysis()
    const saved = await put(body)
    expect(saved.status).toBe(201)
    expect(saved.body.savedAt).toEqual(expect.any(String))

    const read = await get()
    expect(read.status).toBe(200)
    expect(read.body).toEqual({ ...body, savedAt: saved.body.savedAt })
  })

  it('answers 200 on the second save and replaces the stored analysis', async () => {
    await put(buildAnalysis({ collectionFolder: 'coletas/primeira' }))
    const second = await put(buildAnalysis({ collectionFolder: 'coletas/segunda' }))

    expect(second.status).toBe(200)
    expect((await get()).body.collectionFolder).toBe('coletas/segunda')
    const rows = app.database.prepare('SELECT COUNT(*) AS total FROM linkedin_analyses').get() as {
      total: number
    }
    expect(rows.total).toBe(1)
  })

  it('fills the optional sections with empty defaults when only the essentials are sent', async () => {
    const essentials = {
      schema: 'linkedin-analysis/1',
      analyzedAt: '2026-12-25',
      collectedAt: '2026-12-24',
      competitors: ['Alfa Pesquisa'],
      opening: { question: 'Pergunta', answer: 'Resposta', certainty: 'baixa' },
      conclusions: [{ text: 'Algo', kind: 'inference', certainty: 'baixa' }],
    }

    const saved = await put(essentials)

    expect(saved.status).toBe(201)
    expect(saved.body).toMatchObject({
      collectionFolder: '',
      missingCompetitors: [],
      competitorReports: [],
      crossCompetitor: { status: 'not_possible', blocks: [] },
      recommendation: { intro: '', items: [] },
      confidence: { rows: [], nullFields: null, divergences: [] },
      missing: [],
      assumptions: [],
      base: { files: [], samples: [] },
    })
    expect(saved.body.conclusions[0].evidences).toEqual([])
  })

  it('drops unknown keys instead of refusing the body', async () => {
    const saved = await put(
      buildAnalysis({ extra: 'ignored', opening: { ...buildAnalysis().opening, surplus: 1 } }),
    )

    expect(saved.status).toBe(201)
    expect(saved.body).not.toHaveProperty('extra')
    expect(saved.body.opening).not.toHaveProperty('surplus')
  })

  it('accepts a real-size body of about 35 KB or more', async () => {
    const body = buildRealSizeAnalysis()
    expect(Buffer.byteLength(JSON.stringify(body))).toBeGreaterThanOrEqual(REAL_BODY_MIN_BYTES)
    expect(Buffer.byteLength(JSON.stringify(body))).toBeLessThan(ONE_MEGABYTE)

    const saved = await put(body)
    expect(saved.status).toBe(201)

    const read = await get()
    expect(read.status).toBe(200)
    expect(read.body.competitorReports[0].sections).toHaveLength(6)
    expect(read.body.competitorReports[0].sections[0].blocks).toHaveLength(9)
  })

  describe('validation names the invalid field', () => {
    async function fieldsOf(body: unknown) {
      const result = await put(body)
      expect(result.status).toBe(400)
      expect(result.body.error.code).toBe('VALIDATION_ERROR')

      return result.body.error.fields?.map((field) => field.field)
    }

    it('refuses a body without conclusions', async () => {
      const body: Record<string, unknown> = buildAnalysis()
      delete body.conclusions

      expect(await fieldsOf(body)).toEqual(['conclusions'])
    })

    it('refuses an invalid certainty inside a conclusion', async () => {
      const body = buildAnalysis({
        conclusions: [{ text: 'Algo', kind: 'fact', certainty: 'certíssima', evidences: [] }],
      })

      expect(await fieldsOf(body)).toEqual(['conclusions[0].certainty'])
    })

    it('refuses an invalid evidence url and accepts LinkedIn post urls', async () => {
      const body = buildAnalysis({
        conclusions: [
          {
            text: 'Algo',
            kind: 'fact',
            certainty: 'alta',
            evidences: [buildEvidence(1), { statement: 'Sem link', url: 'nao e url' }],
          },
        ],
      })

      expect(await fieldsOf(body)).toEqual(['conclusions[0].evidences[1].url'])
    })

    it('refuses an unknown block type and an empty competitor list', async () => {
      const unknownBlock = buildAnalysis({
        competitorReports: [
          {
            competitor: 'Alfa Pesquisa',
            sections: [{ id: 'a', title: 'A', blocks: [{ type: 'chart' }] }],
          },
        ],
      })

      expect(await fieldsOf(unknownBlock)).toEqual([
        'competitorReports[0].sections[0].blocks[0].type',
      ])
      expect(await fieldsOf(buildAnalysis({ competitors: [] }))).toEqual(['competitors'])
    })

    it('refuses an invalid analysis date', async () => {
      expect(await fieldsOf(buildAnalysis({ analyzedAt: 'ontem' }))).toEqual(['analyzedAt'])
    })
  })

  it('answers 404 PROJECT_NOT_FOUND on both routes for an unknown project', async () => {
    const results = [await put(buildAnalysis(), 'nao-existe'), await get('nao-existe')]

    for (const result of results) {
      expect(result.status).toBe(404)
      expect(result.body.error.code).toBe('PROJECT_NOT_FOUND')
    }
  })

  it('answers 413 above the 1 MB body limit', async () => {
    const result = await put(buildAnalysis({ assumptions: [buildLongText(ONE_MEGABYTE + 10)] }))

    expect(result.status).toBe(413)
    expect(result.body.error.code).toBe('PAYLOAD_TOO_LARGE')
  })
})
