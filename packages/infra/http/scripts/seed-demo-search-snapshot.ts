import { sendJson } from './send-json'

type DemoMetrics = {
  clicks: number
  impressions: number
  ctr: number
  position: number
}

type DemoQueryRow = DemoMetrics & { query: string }

type DemoPageRow = DemoMetrics & { page: string }

type DemoIndexing = {
  indexed: number
  notIndexed: number
  reasons: { reason: string; pages: number }[]
}

type DemoSnapshot = {
  property: string
  collectedAt: string
  periodStart: string
  periodEnd: string
  totals: DemoMetrics
  queries: DemoQueryRow[]
  pages: DemoPageRow[]
  indexing: DemoIndexing | null
}

type SnapshotPlan = {
  daysAgo: number
  totals: DemoMetrics
  impressionsScale: number
  indexing: DemoIndexing | null
}

type RowShape = {
  count: number
  firstPosition: number
  lastPosition: number
  firstImpressions: number
  impressionsStep: number
  clickRate: number
}

export const DEMO_SEARCH_PROPERTY = 'sc-domain:bancada.app'
export const LATEST_SNAPSHOT_DAYS_AGO = 34
export const PREVIOUS_SNAPSHOT_DAYS_AGO = 64
export const LATEST_SNAPSHOT_TOTALS = { clicks: 1240, impressions: 58300, ctr: 2.13, position: 18.4 }
export const PREVIOUS_SNAPSHOT_TOTALS = { clicks: 980, impressions: 51200, ctr: 1.91, position: 21.2 }
export const NEAR_TOP_TEN_QUERY_COUNT = 46
export const NEAR_TOP_TEN_PAGE_COUNT = 22

const PERIOD_LAST_DAY_OFFSET = 27
const PERCENT = 100
const CTR_DECIMALS = 100
const POSITION_DECIMALS = 10
const LATEST_IMPRESSIONS_SCALE = 1
const PREVIOUS_IMPRESSIONS_SCALE = 0.85
const SITE_URL = 'https://bancada.app'

const LATEST_INDEXING: DemoIndexing = {
  indexed: 120,
  notIndexed: 35,
  reasons: [
    { reason: 'Rastreada, mas ainda não indexada', pages: 14 },
    { reason: 'Descoberta, mas ainda não indexada', pages: 11 },
    { reason: 'Página com redirecionamento', pages: 6 },
    { reason: 'Excluída pela tag "noindex"', pages: 4 },
  ],
}

const QUERY_SUBJECTS = [
  'orçamento de marcenaria',
  'sistema para marcenaria',
  'controle de estoque de mdf',
  'plano de corte de chapas',
  'software de orçamento de móveis',
  'app para marceneiro',
]

const QUERY_SUFFIXES = ['', 'grátis', 'pelo celular', 'em pdf', 'modelo', 'como fazer', 'preço', 'para oficina pequena']

const TOP_QUERIES = [
  'bancada marcenaria',
  'bancada app',
  'bancada orçamento pdf',
  'quadro de pedidos da oficina',
  'orçamento pelo whatsapp marcenaria',
]

const FAR_QUERIES = ['gestão de oficina de móveis planejados', 'calcular margem de móvel sob medida', 'aplicativo de agenda de entrega de móveis']

const PAGE_TOPICS = [
  'como-fazer-orcamento-de-marcenaria',
  'controle-de-estoque-de-mdf',
  'plano-de-corte-de-chapas',
  'quanto-cobrar-por-movel-sob-medida',
  'orcamento-em-pdf-pelo-whatsapp',
  'quadro-de-pedidos-para-oficina',
  'margem-de-lucro-em-marcenaria',
  'agenda-de-entrega-de-moveis',
  'recibo-de-sinal-para-marceneiro',
  'planilha-de-orcamento-de-moveis',
  'checklist-de-medicao-no-cliente',
]

const TOP_PAGES = [`${SITE_URL}/`, `${SITE_URL}/precos`, `${SITE_URL}/orcamento-em-pdf`, `${SITE_URL}/estoque-de-chapas`]

const FAR_PAGES = [`${SITE_URL}/blog/historia-da-marcenaria`, `${SITE_URL}/blog/madeira-de-demolicao`]

const NEAR_QUERIES_SHAPE: RowShape = {
  count: NEAR_TOP_TEN_QUERY_COUNT,
  firstPosition: 8,
  lastPosition: 20,
  firstImpressions: 640,
  impressionsStep: 10,
  clickRate: 0.012,
}

const TOP_QUERIES_SHAPE: RowShape = {
  count: TOP_QUERIES.length,
  firstPosition: 3,
  lastPosition: 7,
  firstImpressions: 2400,
  impressionsStep: 300,
  clickRate: 0.05,
}

const FAR_QUERIES_SHAPE: RowShape = {
  count: FAR_QUERIES.length,
  firstPosition: 24.5,
  lastPosition: 42.3,
  firstImpressions: 400,
  impressionsStep: 90,
  clickRate: 0.002,
}

const NEAR_PAGES_SHAPE: RowShape = {
  count: NEAR_TOP_TEN_PAGE_COUNT,
  firstPosition: 8,
  lastPosition: 20,
  firstImpressions: 960,
  impressionsStep: 30,
  clickRate: 0.014,
}

const TOP_PAGES_SHAPE: RowShape = {
  count: TOP_PAGES.length,
  firstPosition: 3,
  lastPosition: 7,
  firstImpressions: 3200,
  impressionsStep: 500,
  clickRate: 0.06,
}

const FAR_PAGES_SHAPE: RowShape = {
  count: FAR_PAGES.length,
  firstPosition: 26,
  lastPosition: 38,
  firstImpressions: 300,
  impressionsStep: 100,
  clickRate: 0.003,
}

export function daysAgoDate(days: number, today = new Date()): string {
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days)
  const month = String(day.getMonth() + 1).padStart(2, '0')
  const dayOfMonth = String(day.getDate()).padStart(2, '0')
  return `${day.getFullYear()}-${month}-${dayOfMonth}`
}

function buildMetricRows(shape: RowShape, impressionsScale: number): DemoMetrics[] {
  const lastIndex = Math.max(shape.count - 1, 1)

  return Array.from({ length: shape.count }, (_, index) => {
    const impressions = Math.round((shape.firstImpressions - index * shape.impressionsStep) * impressionsScale)
    const clicks = Math.round(impressions * shape.clickRate)
    const position = shape.firstPosition + ((shape.lastPosition - shape.firstPosition) * index) / lastIndex

    return {
      clicks,
      impressions,
      ctr: Math.round((clicks / impressions) * PERCENT * CTR_DECIMALS) / CTR_DECIMALS,
      position: Math.round(position * POSITION_DECIMALS) / POSITION_DECIMALS,
    }
  })
}

function nearQueryLabel(index: number): string {
  const subject = QUERY_SUBJECTS[index % QUERY_SUBJECTS.length]
  const suffix = QUERY_SUFFIXES[Math.floor(index / QUERY_SUBJECTS.length)]
  return suffix === '' ? subject : `${subject} ${suffix}`
}

function nearPageLabel(index: number): string {
  const topic = PAGE_TOPICS[index % PAGE_TOPICS.length]
  const variant = index < PAGE_TOPICS.length ? '' : '-passo-a-passo'
  return `${SITE_URL}/blog/${topic}${variant}`
}

function buildQueryRows(impressionsScale: number): DemoQueryRow[] {
  const groups: [RowShape, (index: number) => string][] = [
    [NEAR_QUERIES_SHAPE, nearQueryLabel],
    [TOP_QUERIES_SHAPE, (index) => TOP_QUERIES[index]],
    [FAR_QUERIES_SHAPE, (index) => FAR_QUERIES[index]],
  ]

  return groups.flatMap(([shape, labelOf]) =>
    buildMetricRows(shape, impressionsScale).map((metrics, index) => ({ query: labelOf(index), ...metrics })),
  )
}

function buildPageRows(impressionsScale: number): DemoPageRow[] {
  const groups: [RowShape, (index: number) => string][] = [
    [NEAR_PAGES_SHAPE, nearPageLabel],
    [TOP_PAGES_SHAPE, (index) => TOP_PAGES[index]],
    [FAR_PAGES_SHAPE, (index) => FAR_PAGES[index]],
  ]

  return groups.flatMap(([shape, labelOf]) =>
    buildMetricRows(shape, impressionsScale).map((metrics, index) => ({ page: labelOf(index), ...metrics })),
  )
}

function buildSnapshot({ daysAgo, totals, impressionsScale, indexing }: SnapshotPlan): DemoSnapshot {
  return {
    property: DEMO_SEARCH_PROPERTY,
    collectedAt: daysAgoDate(daysAgo),
    periodStart: daysAgoDate(daysAgo + PERIOD_LAST_DAY_OFFSET),
    periodEnd: daysAgoDate(daysAgo),
    totals,
    queries: buildQueryRows(impressionsScale),
    pages: buildPageRows(impressionsScale),
    indexing,
  }
}

export async function saveSearchSnapshots(apiUrl: string, projectId: string): Promise<void> {
  const plans: SnapshotPlan[] = [
    {
      daysAgo: PREVIOUS_SNAPSHOT_DAYS_AGO,
      totals: PREVIOUS_SNAPSHOT_TOTALS,
      impressionsScale: PREVIOUS_IMPRESSIONS_SCALE,
      indexing: null,
    },
    {
      daysAgo: LATEST_SNAPSHOT_DAYS_AGO,
      totals: LATEST_SNAPSHOT_TOTALS,
      impressionsScale: LATEST_IMPRESSIONS_SCALE,
      indexing: LATEST_INDEXING,
    },
  ]

  for (const plan of plans) {
    await sendJson(apiUrl, 'POST', `/projects/${projectId}/search-snapshots`, buildSnapshot(plan))
  }
}
