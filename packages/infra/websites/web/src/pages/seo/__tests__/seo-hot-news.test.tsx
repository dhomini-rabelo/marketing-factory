import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Document } from '@/api/models/document'
import { API_ROUTES } from '@/api/routes'
import type { MockRoutes } from '@/__tests__/utils/mock-api'
import { HOT_NEWS_DOCUMENT_TITLE, POST_CALENDAR_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'

const PROJECT_ID = 'p1'
const NEWS_SLUG = 'noticias-quentes'
const CALENDAR_SLUG = 'calendario-de-posts'
const PLAN_REGION = 'Planejamento de posts'
const NEWS_ARTICLE = 'Notícias quentes'
const OUTDATED_ASIDE = 'Notícias mais novas que o calendário'
const CALENDAR_COPY_LABEL = 'Copiar prompt do calendário'

const listRoute = `GET ${API_ROUTES.documents.list(PROJECT_ID)}`
const newsDetailRoute = `GET ${API_ROUTES.documents.detail(PROJECT_ID, NEWS_SLUG)}`
const calendarDetailRoute = `GET ${API_ROUTES.documents.detail(PROJECT_ID, CALENDAR_SLUG)}`

const NEWS_HEADER = '| data | título | fonte | link | resumo | por que importa | gancho | verificação |'
const NEWS_SEPARATOR = '|---|---|---|---|---|---|---|---|'
const OLDER_ROW =
  '| 2026-12-01 | IA ajuda atas | Portal A | https://a.com/ia | Resumo A | Importa A | Gancho A | verificada |'
const NEWER_ROW =
  '| 2026-12-05 | Nova regra de reuniões | Portal B | https://b.com/regra | Resumo B | Importa B | Gancho B | não verificada |'

const CALENDAR_HEADER = '| data | canal | título | consulta principal | intenção | tipo | motivo | notícia |'
const CALENDAR_ROW = '| 2026-12-10 | site | Página de preços atualizada | preço do plano | transacional | atualização | Página perdeu posição | — |'

function buildNewsBody(researchedAt: string, rows: string[]): string {
  return [
    `Pesquisado em: ${researchedAt}`,
    'Janela: 2026-11-29 a 2026-12-06',
    'Pesquisado por: Grok Bot',
    'Nicho usado: ferramentas de ata de reunião',
    '',
    NEWS_HEADER,
    NEWS_SEPARATOR,
    ...rows,
    '',
    '## Descartadas',
    '- nada',
    '',
    '## O que faltou',
    '- nada',
  ].join('\n')
}

function buildCalendarBody(generatedAt: string): string {
  return [
    `Gerado em: ${generatedAt}`,
    '',
    CALENDAR_HEADER,
    '|---|---|---|---|---|---|---|---|',
    CALENDAR_ROW,
    '',
    '## Fontes',
    '- Rodada de SEO de 2026-11-20',
    '',
    '## O que faltou',
    '- nada',
  ].join('\n')
}

function buildDocument(slug: string, title: string, body: string): Document {
  return { slug, title, description: title, body, createdAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z' }
}

type DocumentsInput = {
  newsBody?: string
  calendarBody?: string
}

function buildDocumentRoutes({ newsBody, calendarBody }: DocumentsInput): MockRoutes {
  const documents = []
  const routes: MockRoutes = {}
  if (newsBody !== undefined) {
    const news = buildDocument(NEWS_SLUG, HOT_NEWS_DOCUMENT_TITLE, newsBody)
    documents.push({ slug: news.slug, title: news.title, description: news.description, updatedAt: news.updatedAt })
    routes[newsDetailRoute] = { body: news }
  }
  if (calendarBody !== undefined) {
    const calendar = buildDocument(CALENDAR_SLUG, POST_CALENDAR_DOCUMENT_TITLE, calendarBody)
    documents.push({ slug: calendar.slug, title: calendar.title, description: calendar.description, updatedAt: calendar.updatedAt })
    routes[calendarDetailRoute] = { body: calendar }
  }
  routes[listRoute] = { body: { documents } }
  return routes
}

function getNewsArticle() {
  return within(screen.getByRole('article', { name: NEWS_ARTICLE }))
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 6, 12))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('SeoPage hot news part', () => {
  it('shows the empty state with the three steps and keeps the empty plan below it when nothing is saved', async () => {
    renderSeoTab({ tab: 'planejamento' })

    await screen.findByRole('article', { name: NEWS_ARTICLE })
    const news = getNewsArticle()
    expect(await news.findByText('Nenhuma pesquisa de notícias gravada ainda')).toBeInTheDocument()
    expect(news.getByText(/Clique em "Pesquisar notícias quentes"/)).toBeInTheDocument()
    expect(news.getByText(/Cole o prompt no Grok Bot: ele pesquisa as notícias dos últimos 7 dias/)).toBeInTheDocument()
    expect(news.getByText('Quando ele terminar, recarregue esta tela.')).toBeInTheDocument()
    expect(await getRegion(PLAN_REGION).findByText('Nenhum calendário de posts gravado ainda')).toBeInTheDocument()
  })

  it('shows a loading message while the document does not answer', async () => {
    let release: () => void = () => undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const body = buildNewsBody('2026-12-06', [OLDER_ROW])
    renderSeoTab({
      tab: 'planejamento',
      routes: {
        ...buildDocumentRoutes({ newsBody: body }),
        [newsDetailRoute]: async () => {
          await gate
          return { body: buildDocument(NEWS_SLUG, HOT_NEWS_DOCUMENT_TITLE, body) }
        },
      },
    })

    expect(await getNewsArticle().findByText('Carregando as notícias')).toBeInTheDocument()

    release()
    expect(await getNewsArticle().findByRole('list', { name: 'Notícias da pesquisa' })).toBeInTheDocument()
  })

  it('shows an error and retries until the list appears', async () => {
    let status = 500
    const body = buildNewsBody('2026-12-06', [OLDER_ROW])
    const { user } = renderSeoTab({
      tab: 'planejamento',
      routes: {
        ...buildDocumentRoutes({ newsBody: body }),
        [newsDetailRoute]: () =>
          status === 500
            ? { status, body: { error: { code: 'INTERNAL', message: 'Falhou' } } }
            : { body: buildDocument(NEWS_SLUG, HOT_NEWS_DOCUMENT_TITLE, body) },
      },
    })

    expect(await getNewsArticle().findByText('Não foi possível carregar as notícias')).toBeInTheDocument()

    status = 200
    await user.click(getNewsArticle().getByRole('button', { name: 'Tentar de novo' }))

    expect(await getNewsArticle().findByRole('list', { name: 'Notícias da pesquisa' })).toBeInTheDocument()
  })

  it('opens the hot news prompt with the project documents address when the button is clicked', async () => {
    const { user } = renderSeoTab({ tab: 'planejamento' })

    await screen.findByRole('article', { name: NEWS_ARTICLE })
    const button = getNewsArticle().getByRole('button', { name: 'Pesquisar notícias quentes' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await user.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'true')
    const prompt = getNewsArticle().getByText(new RegExp(`/projects/${PROJECT_ID}/documents`))
    expect(prompt).toBeInTheDocument()
    const projectAddresses = new Set(prompt.textContent?.match(/\/projects\/[^\s/"]+/g))
    expect([...projectAddresses]).toEqual([`/projects/${PROJECT_ID}`])
    expect(getNewsArticle().getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
  })

  it('lists the news from the newest to the oldest with link, source, date, reason, hook and the unverified badge', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildDocumentRoutes({ newsBody: buildNewsBody('2026-12-06', [OLDER_ROW, NEWER_ROW]) }) })

    const list = await getNewsArticle().findByRole('list', { name: 'Notícias da pesquisa' })
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Nova regra de reuniões')
    expect(items[1]).toHaveTextContent('IA ajuda atas')

    const newer = within(items[0])
    expect(newer.getByRole('link', { name: 'Nova regra de reuniões' })).toHaveAttribute('href', 'https://b.com/regra')
    expect(newer.getByRole('link', { name: 'Nova regra de reuniões' })).toHaveAttribute('target', '_blank')
    expect(newer.getByText('Portal B')).toBeInTheDocument()
    expect(newer.getByText('05/12/2026')).toBeInTheDocument()
    expect(newer.getByText('Por que importa:')).toBeInTheDocument()
    expect(newer.getByText('Importa B')).toBeInTheDocument()
    expect(newer.getByText('Gancho B')).toBeInTheDocument()
    expect(newer.getByText('não verificada')).toBeInTheDocument()
    expect(within(items[1]).queryByText('não verificada')).not.toBeInTheDocument()
    expect(
      getNewsArticle().getByText('Pesquisa de 06/12/2026 por Grok Bot · notícias de 29/11/2026 a 06/12/2026 · 2 notícias, 1 não verificada'),
    ).toBeInTheDocument()
  })

  it('shows the empty-window message when the research has a table with no news', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildDocumentRoutes({ newsBody: buildNewsBody('2026-12-06', []) }) })

    expect(await getNewsArticle().findByText('Nenhuma notícia do nicho nos 7 dias até 06/12/2026')).toBeInTheDocument()
    expect(getNewsArticle().queryByRole('list', { name: 'Notícias da pesquisa' })).not.toBeInTheDocument()
  })

  it('does not remind the research at 7 days old', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildDocumentRoutes({ newsBody: buildNewsBody('2026-11-29', [OLDER_ROW]) }) })

    await getNewsArticle().findByRole('list', { name: 'Notícias da pesquisa' })
    expect(getNewsArticle().queryByText(/pesquise de novo/)).not.toBeInTheDocument()
  })

  it('reminds the research at 8 days old', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildDocumentRoutes({ newsBody: buildNewsBody('2026-11-28', [OLDER_ROW]) }) })

    const reminder = await getNewsArticle().findByRole('status', { name: 'Lembrete de nova pesquisa de notícias' })
    expect(reminder).toHaveTextContent('Notícias de 28/11/2026: pesquise de novo')
  })

  it('warns that the news are newer than the calendar with the calendar prompt inside the warning', async () => {
    renderSeoTab({
      tab: 'planejamento',
      routes: buildDocumentRoutes({
        newsBody: buildNewsBody('2026-12-05', [OLDER_ROW]),
        calendarBody: buildCalendarBody('2026-12-01'),
      }),
    })

    const aside = await screen.findByRole('complementary', { name: OUTDATED_ASIDE })
    expect(within(aside).getByText(/Há notícias mais novas que o calendário: gere o calendário de novo\./)).toBeInTheDocument()
    expect(within(aside).getByText(/Calendário gerado em 01\/12\/2026; notícias pesquisadas em 05\/12\/2026/)).toBeInTheDocument()
    await waitFor(() => expect(within(aside).getByRole('button', { name: CALENDAR_COPY_LABEL })).toBeInTheDocument())
  })

  it('does not warn when the news are not newer than the calendar', async () => {
    renderSeoTab({
      tab: 'planejamento',
      routes: buildDocumentRoutes({
        newsBody: buildNewsBody('2026-11-30', [OLDER_ROW]),
        calendarBody: buildCalendarBody('2026-12-01'),
      }),
    })

    await getNewsArticle().findByRole('list', { name: 'Notícias da pesquisa' })
    await getRegion(PLAN_REGION).findByRole('table', { name: 'Pauta do mês' })
    expect(screen.queryByRole('complementary', { name: OUTDATED_ASIDE })).not.toBeInTheDocument()
  })

  it('does not warn when there is no calendar', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildDocumentRoutes({ newsBody: buildNewsBody('2026-12-05', [OLDER_ROW]) }) })

    await getNewsArticle().findByRole('list', { name: 'Notícias da pesquisa' })
    expect(await getRegion(PLAN_REGION).findByText('Nenhum calendário de posts gravado ainda')).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: OUTDATED_ASIDE })).not.toBeInTheDocument()
  })

  it('shows the saved text with a warning when the document is out of format', async () => {
    const brokenBody = 'Notícias em texto livre, sem tabela'
    renderSeoTab({ tab: 'planejamento', routes: buildDocumentRoutes({ newsBody: brokenBody }) })

    expect(await getNewsArticle().findByText('Notícias fora do formato: pesquise de novo pelo prompt')).toBeInTheDocument()
    expect(getNewsArticle().getByText(brokenBody)).toBeInTheDocument()
    expect(getNewsArticle().queryByRole('list', { name: 'Notícias da pesquisa' })).not.toBeInTheDocument()
  })

  it('only reads the documents list and the news document, and writes nothing', async () => {
    const { fetchMock, requestsTo } = renderSeoTab({
      tab: 'planejamento',
      routes: buildDocumentRoutes({ newsBody: buildNewsBody('2026-12-06', [OLDER_ROW]) }),
    })

    await getNewsArticle().findByRole('list', { name: 'Notícias da pesquisa' })

    const documentCalls = fetchMock.mock.calls
      .map(([input, init]) => `${init?.method ?? 'GET'} ${String(input)}`)
      .filter((call) => call.includes('/documents'))
    const unique = [...new Set(documentCalls)].map((call) => call.replace(/^(\w+) .*?\/projects/, '$1 /projects'))
    expect(unique.sort()).toEqual(
      [`GET ${API_ROUTES.documents.list(PROJECT_ID)}`, `GET ${API_ROUTES.documents.detail(PROJECT_ID, NEWS_SLUG)}`].sort(),
    )
    expect(requestsTo('POST', API_ROUTES.documents.list(PROJECT_ID))).toEqual([])
    expect(requestsTo('PUT', API_ROUTES.documents.list(PROJECT_ID))).toEqual([])
  })
})
