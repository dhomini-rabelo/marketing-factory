import {
  Channel,
  FindingAspect,
  FindingKind,
  type ChannelAnalysis,
  type Finding,
} from '@/api/models/channel-analysis'
import { CompetitorApproval, CompetitorRole, type Competitor, type CompetitorsList } from '@/api/models/competitor'
import type { Document } from '@/api/models/document'
import { API_ROUTES } from '@/api/routes'
import type { MockRoutes } from '@/__tests__/utils/mock-api'
import { ADS_RESEARCH_PROMPT_TEMPLATES } from '@/pages/channel/ads/utils/ads-research-prompt-templates'

export const PROJECT_ID = 'p1'
export const PROJECT_NAME = 'Forno Comunitário'

export const ANALYSIS_ROUTE = `GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.ADS)}`
export const COMPETITORS_ROUTE = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`
export const DOCUMENTS_ROUTE = `GET ${API_ROUTES.documents.list(PROJECT_ID)}`
export const PROJECT_ROUTE = `GET ${API_ROUTES.projects.detail(PROJECT_ID)}`

export const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
export const analysisNotFound = { status: 404, body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem análise' } } }

function buildCompetitor(id: string, name: string): Competitor {
  return {
    id,
    name,
    role: CompetitorRole.MAIN,
    marketFocus: 'Foco',
    services: 'Serviços',
    features: 'Funções',
    audience: 'Público',
    rationale: 'Motivo',
    url: null,
    incorrect: false,
    qualifiedAt: '2026-03-01T12:00:00.000Z',
  }
}

export const APPROVED_COMPETITORS: CompetitorsList = {
  approval: CompetitorApproval.APPROVED,
  competitors: [buildCompetitor('alfa', 'Ateliê Alfa'), buildCompetitor('beta', 'Oficina Beta')],
}

export const FACT_FINDING: Finding = {
  competitor: 'Ateliê Alfa',
  aspect: FindingAspect.FORMAT,
  kind: FindingKind.FACT,
  statement: 'Os anúncios usam uma foto do forno.',
  url: 'https://biblioteca.example/anuncio/7',
  excerpt: 'Reserve seu horário',
  tool: 'Navegador sem login',
}

export function buildAnalysis(changes: Partial<ChannelAnalysis> = {}): ChannelAnalysis {
  return {
    channel: Channel.ADS,
    partial: true,
    score: 9,
    rationale: 'Dois concorrentes anunciam com frequência.',
    bestContent: { type: 'Imagem com convite para teste', evidence: 'Um anúncio visto.', basis: FindingKind.FACT },
    findings: [FACT_FINDING],
    collectedAt: '2026-03-15T12:00:00.000Z',
    ...changes,
  }
}

export function buildLinkedAnalysis(changes: Partial<ChannelAnalysis> = {}): ChannelAnalysis {
  return buildAnalysis({ rationale: 'Pela coleta de Anúncios: 2 de 2 concorrentes lidos.', ...changes })
}

export function buildCollection(changes: Partial<Document> = {}): Document {
  return {
    slug: 'anuncios-coleta',
    title: 'Anúncios coleta',
    description: 'Coleta completa de Anúncios: 2 concorrentes',
    body: 'Anúncio inventado: https://biblioteca.example/anuncio/1001',
    createdAt: '2026-03-10T12:00:00.000Z',
    updatedAt: '2026-03-10T12:00:00.000Z',
    ...changes,
  }
}

export function buildAdsRoutes({
  analysis = buildAnalysis(),
  documents = [],
}: { analysis?: ChannelAnalysis | null; documents?: Document[] } = {}): MockRoutes {
  return {
    [ANALYSIS_ROUTE]: analysis ? { body: analysis } : analysisNotFound,
    [COMPETITORS_ROUTE]: { body: APPROVED_COMPETITORS },
    [DOCUMENTS_ROUTE]: { body: { documents } },
    [PROJECT_ROUTE]: { body: { id: PROJECT_ID, name: PROJECT_NAME } },
    ...Object.fromEntries(
      documents.map((document) => [
        `GET ${API_ROUTES.documents.detail(PROJECT_ID, document.slug)}`,
        { body: document },
      ]),
    ),
  }
}

export function readPromptExample(): ChannelAnalysis {
  const json = /```json\n([\s\S]*?)\n```/.exec(ADS_RESEARCH_PROMPT_TEMPLATES.analysis)?.[1]
  if (!json) throw new Error('O prompt da análise não tem exemplo em JSON')

  return { ...buildAnalysis(), ...(JSON.parse(json) as Partial<ChannelAnalysis>) }
}
