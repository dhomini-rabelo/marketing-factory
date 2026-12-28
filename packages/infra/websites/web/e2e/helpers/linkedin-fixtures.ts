import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, type APIRequestContext } from '@playwright/test'
import {
  API_URL,
  approveCompetitorsViaApi,
  saveChannelViaApi,
  saveCompetitorsViaApi,
  type ChannelAnalysisInput,
  type CompetitorInput,
} from '@e2e/helpers/project-api'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'

const HTTP_OK = 200
const HTTP_CREATED = 201
const FIXTURES_DIRECTORY = new URL('../../../../http/scripts/fixtures/linkedin/', import.meta.url)

export type LinkedinScenario = 'full' | 'collection-only' | 'synthesis-only' | 'none'

export type LinkedinCompetitorFixture = Omit<LinkedinCompetitorHttp, 'name' | 'normalizedName'>

export type LinkedinFixtures = {
  competitors: CompetitorInput[]
  synthesis: ChannelAnalysisInput
  competitorFiles: LinkedinCompetitorFixture[]
}

function readFixture<Fixture>(fileName: string): Fixture {
  return JSON.parse(readFileSync(fileURLToPath(new URL(fileName, FIXTURES_DIRECTORY)), 'utf8')) as Fixture
}

function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function readLinkedinCompetitorFixtures(): LinkedinFixtures {
  const competitors = readFixture<CompetitorInput[]>('competitors.json')
  return {
    competitors,
    synthesis: readFixture<ChannelAnalysisInput>('synthesis.json'),
    competitorFiles: competitors.map((competitor) =>
      readFixture<LinkedinCompetitorFixture>(`${slugify(competitor.name)}.json`),
    ),
  }
}

export async function saveLinkedinCompetitorViaApi(
  request: APIRequestContext,
  projectId: string,
  name: string,
  body: LinkedinCompetitorFixture,
): Promise<void> {
  const response = await request.put(
    `${API_URL}/projects/${projectId}/channels/linkedin/competitors/${encodeURIComponent(name)}`,
    { data: body },
  )
  expect([HTTP_OK, HTTP_CREATED]).toContain(response.status())
}

export async function saveLinkedinFixturesViaApi(
  request: APIRequestContext,
  projectId: string,
  scenario: LinkedinScenario,
): Promise<void> {
  if (scenario === 'none') return

  const { competitors, synthesis, competitorFiles } = readLinkedinCompetitorFixtures()
  await saveCompetitorsViaApi(request, projectId, competitors)
  await approveCompetitorsViaApi(request, projectId)

  if (scenario !== 'synthesis-only') {
    for (const [index, competitor] of competitors.entries()) {
      await saveLinkedinCompetitorViaApi(request, projectId, competitor.name, competitorFiles[index])
    }
  }

  if (scenario !== 'collection-only') {
    await saveChannelViaApi(request, projectId, 'linkedin', synthesis)
  }
}

export const ANALYSIS_EVIDENCE_URL = 'https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000101/'
export const ANALYSIS_COLLECTED_AT = '2026-12-06T15:20:00-03:00'
export const ANALYSIS_TABLE_CAPTION = 'Formatos por concorrente'

type LinkedinAnalysisBody = Record<string, unknown>

export function buildLinkedinAnalysisBody(overrides: LinkedinAnalysisBody = {}): LinkedinAnalysisBody {
  const competitors = readLinkedinCompetitorFixtures().competitors.map((competitor) => competitor.name)
  return {
    schema: 'linkedin-analysis-v1',
    analyzedAt: '2026-12-10',
    collectedAt: ANALYSIS_COLLECTED_AT,
    collectionFolder: 'coletas/2026-12-06',
    competitors,
    missingCompetitors: [],
    opening: {
      question: 'O que os concorrentes publicam no LinkedIn?',
      answer: 'Publicam carrossel e texto curto, com ritmo semanal.',
      certainty: 'média',
      certaintyReason: 'Amostra de posts recentes de cada concorrente.',
      unknowns: [{ item: 'Alcance real dos posts', searchedIn: 'página pública' }],
    },
    conclusions: [
      {
        text: 'Carrossel concentra as maiores reações.',
        kind: 'fact',
        certainty: 'alta',
        evidences: [
          { statement: 'Post com mais reações da amostra', ref: 'P1', url: ANALYSIS_EVIDENCE_URL, competitor: competitors[0] },
        ],
      },
      { text: 'A frequência sobe às terças.', kind: 'inference', certainty: 'baixa', evidences: [] },
    ],
    base: { files: [{ name: 'alfa-pesquisa.json', use: 'Posts da Alfa Pesquisa' }], samples: [] },
    competitorReports: [
      {
        competitor: competitors[0],
        sections: [{ id: 'formatos', title: 'Formatos', blocks: [{ type: 'note', text: 'Predomina carrossel.' }] }],
      },
    ],
    crossCompetitor: {
      status: 'done',
      blocks: [
        {
          type: 'table',
          caption: ANALYSIS_TABLE_CAPTION,
          columns: ['Concorrente', 'Formato'],
          rows: [[competitors[0], 'Carrossel']],
        },
      ],
    },
    recommendation: {
      intro: 'Testar carrossel semanal.',
      items: [
        { title: 'Carrossel às terças', kind: 'hypothesis', text: 'Publicar às terças.', evidence: 'Conclusão 2', test: 'Quatro semanas' },
      ],
    },
    confidence: {
      rows: [{ claim: 'Carrossel engaja mais', sample: 'Posts lidos', level: 'média', reason: 'Amostra pequena' }],
      nullFields: null,
      divergences: [],
    },
    missing: [{ title: 'Impressões', text: 'Não aparecem na página pública.', answers: 'Alcance real' }],
    assumptions: ['Reações públicas representam o engajamento.'],
    ...overrides,
  }
}

export async function putLinkedinAnalysis(
  request: APIRequestContext,
  projectId: string,
  body: LinkedinAnalysisBody,
): Promise<void> {
  const response = await request.put(`${API_URL}/projects/${projectId}/channels/linkedin/analysis`, { data: body })
  expect([HTTP_OK, HTTP_CREATED]).toContain(response.status())
}
