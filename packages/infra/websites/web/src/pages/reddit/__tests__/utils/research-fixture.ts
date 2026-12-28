import { CompetitorApproval, CompetitorRole, type CompetitorsList } from '@/api/models/competitor'
import type { Document, DocumentSummary } from '@/api/models/document'
import { API_ROUTES } from '@/api/routes'
import type { MockRoutes } from '@/__tests__/utils/mock-api'

export const PROJECT_ID = 'p1'
export const PROJECT_NAME = 'Horta em Vaso'
export const COMPETITOR_NAME = 'Semente Clara'

export const APPROVED_COMPETITORS: CompetitorsList = {
  approval: CompetitorApproval.APPROVED,
  competitors: [
    {
      id: 'semente-clara',
      name: COMPETITOR_NAME,
      role: CompetitorRole.MAIN,
      marketFocus: 'apartamentos',
      services: 'entrega de mudas',
      features: 'lembrete de rega',
      audience: 'quem planta em vaso',
      rationale: 'disputa o mesmo cliente',
      url: null,
      incorrect: false,
      qualifiedAt: '2026-03-01T12:00:00.000Z',
    },
  ],
}

function buildDocument(slug: string, description: string, lines: string[]): Document {
  return {
    slug,
    title: slug,
    description,
    body: [`# ${description}`, '', ...lines].join('\n'),
    createdAt: '2026-03-01T12:00:00.000Z',
    updatedAt: '2026-03-01T12:00:00.000Z',
  }
}

export const REPORT = buildDocument('reddit-relatorio', 'Mercado de hortas em vaso', [
  'Quem planta em apartamento pergunta muito.',
  '',
  '## Quem pergunta',
  '',
  'Ver [a parte das dúvidas](01-duvidas.md) e [as notas de campo](apendice-notas.md).',
])

export const FIRST_PART = buildDocument('reddit-01-duvidas', 'Dúvidas de quem planta', [
  'O que se pergunta antes de comprar.',
  '',
  '## Rega',
  '',
  'Muita gente rega demais.',
  '',
  '## O que não dá para saber',
  '',
  '- Quantos desistem no primeiro mês.',
  '- Quanto gastam por vaso.',
])

export const SECOND_PART = buildDocument('reddit-03-lojas', 'Lojas de sementes', [
  '## Preço',
  '',
  'A loja Broto Azul vende kits.',
])

export const NOTES_APPENDIX = buildDocument('reddit-apendice-notas', 'Notas de campo', [
  '<!-- bloco: tabela -->',
  '| Loja | Nota |',
  '| --- | --- |',
  '| Broto Azul | ver [o catálogo](apendice-catalogo.md) |',
  '',
  'Página [externa](https://exemplo.example/horta) e [endereço recusado](javascript:alert).',
])

export const CATALOG_APPENDIX = buildDocument('reddit-apendice-catalogo', 'Catálogo de vasos', ['Vaso de barro.'])

export const OTHER_DOCUMENT = buildDocument('guia-de-marca', 'Guia de marca', ['Texto.'])

export const RESEARCH_DOCUMENTS = [REPORT, FIRST_PART, SECOND_PART, NOTES_APPENDIX, CATALOG_APPENDIX]

export const LIST_ROUTE = `GET ${API_ROUTES.documents.list(PROJECT_ID)}`

export const detailRoute = (slug: string) => `GET ${API_ROUTES.documents.detail(PROJECT_ID, slug)}`

export function toSummary({ slug, title, description, updatedAt }: Document): DocumentSummary {
  return { slug, title, description, updatedAt }
}

export function buildResearchRoutes(documents: Document[] = RESEARCH_DOCUMENTS): MockRoutes {
  return {
    [LIST_ROUTE]: { body: { documents: documents.map(toSummary) } },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: { body: APPROVED_COMPETITORS },
    [`GET ${API_ROUTES.projects.detail(PROJECT_ID)}`]: { body: { id: PROJECT_ID, name: PROJECT_NAME } },
    ...Object.fromEntries(documents.map((item) => [detailRoute(item.slug), { body: item }])),
  }
}
