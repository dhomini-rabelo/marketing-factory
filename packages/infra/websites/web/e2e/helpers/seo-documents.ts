import { HOT_NEWS_WINDOW_DAYS } from '../../src/layout/utils/prompts/hot-news-limits'

export type HotNewsBodyItem = {
  publishedAt: string
  title: string
  source: string
  url: string
  summary: string
  whyItMatters: string
  hook: string
  isVerified: boolean
}

export type CalendarBodyPost = {
  date: string
  title: string
  mainQuery: string
  intent: string
  type: string
  reason: string
  newsUrl: string | null
  isGenerated: boolean
}

const NO_NEWS_CELL = '—'
const NOTHING_LINE = '- nada'

function padTwoDigits(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())}`
}

export function shiftIsoDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return formatIsoDate(new Date(year, month - 1, day + days))
}

function buildRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`
}

export function buildHotNewsBody({
  researchedAt,
  items,
}: {
  researchedAt: string
  items: HotNewsBodyItem[]
}): string {
  const rows = items.map((item) =>
    buildRow([
      item.publishedAt,
      item.title,
      item.source,
      item.url,
      item.summary,
      item.whyItMatters,
      item.hook,
      item.isVerified ? 'verificada' : 'não verificada',
    ]),
  )

  return [
    `Pesquisado em: ${researchedAt}`,
    `Janela: ${shiftIsoDate(researchedAt, -HOT_NEWS_WINDOW_DAYS)} a ${researchedAt}`,
    'Pesquisado por: e2e',
    'Nicho usado: ferramentas para oficinas',
    '',
    buildRow(['data', 'título', 'fonte', 'link', 'resumo', 'por que importa', 'gancho', 'verificação']),
    buildRow(['---', '---', '---', '---', '---', '---', '---', '---']),
    ...rows,
    '',
    '## Descartadas',
    '- sem link: 1',
    '',
    '## O que faltou',
    NOTHING_LINE,
  ].join('\n')
}

export function buildPostCalendarBody({
  generatedAt,
  posts,
}: {
  generatedAt: string
  posts: CalendarBodyPost[]
}): string {
  const rows = posts.map((post) =>
    buildRow([
      post.date,
      post.title,
      post.mainQuery,
      post.intent,
      post.type,
      post.reason,
      post.newsUrl ?? NO_NEWS_CELL,
      post.isGenerated ? 'gerado' : 'não gerado',
    ]),
  )

  return [
    `Gerado em: ${generatedAt}`,
    '',
    buildRow(['data', 'título', 'consulta principal', 'intenção', 'tipo', 'motivo', 'notícia', 'status']),
    buildRow(['---', '---', '---', '---', '---', '---', '---', '---']),
    ...rows,
    '',
    '## Fontes',
    '- Retrato do Search Console',
    '',
    '## O que faltou',
    NOTHING_LINE,
  ].join('\n')
}
