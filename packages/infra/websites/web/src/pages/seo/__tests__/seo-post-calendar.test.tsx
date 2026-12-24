import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Document } from '@/api/models/document'
import { API_ROUTES } from '@/api/routes'
import type { MockRoutes } from '@/__tests__/utils/mock-api'
import { POST_CALENDAR_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'

const PROJECT_ID = 'p1'
const SLUG = 'calendario-de-posts'
const PLAN_REGION = 'Planejamento de posts'
const MISSING_TITLE = 'O que faltou'
const CALENDAR_REGION = 'Calendário (blog)'
const NEWS_URL = 'https://noticias.exemplo.com/mudanca-no-google'
const COPY_LABEL = 'Copiar prompt do calendário'
const POST_COPY_LABEL = 'Copiar prompt do post'

const listRoute = `GET ${API_ROUTES.documents.list(PROJECT_ID)}`
const detailRoute = `GET ${API_ROUTES.documents.detail(PROJECT_ID, SLUG)}`

const HEADER = '| data | título | consulta principal | intenção | tipo | motivo | notícia | status |'
const POST_WITH_NEWS = `| 2026-12-03 | Como medir SEO em 2026 | medir seo | informacional | conteúdo novo | Consulta perto do top 10 | ${NEWS_URL} | gerado |`
const POST_WITHOUT_NEWS = '| 2026-12-10 | Guia de preços de ferramentas | preço do plano | transacional | atualização | Página perdeu posição | — | não gerado |'

const CALENDAR_BODY = [
  'Gerado em: 2026-12-01',
  '',
  HEADER,
  '|---|---|---|---|---|---|---|---|',
  POST_WITH_NEWS,
  POST_WITHOUT_NEWS,
  '',
  '## Fontes',
  '- Retrato do Search Console de 2026-11-28',
  '- Rodada de SEO de 2026-11-20',
  '',
  '## O que faltou',
  '- Sem notícias verificadas dos últimos 14 dias',
].join('\n')

function buildDocument(body: string): Document {
  return {
    slug: SLUG,
    title: POST_CALENDAR_DOCUMENT_TITLE,
    description: 'Calendário',
    body,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  }
}

function buildCalendarRoutes(body: string): MockRoutes {
  const { slug, title, description, updatedAt } = buildDocument(body)
  return {
    [listRoute]: { body: { documents: [{ slug, title, description, updatedAt }] } },
    [detailRoute]: { body: buildDocument(body) },
  }
}

function calendarRegion() {
  return screen.getByRole('region', { name: CALENDAR_REGION })
}

function readDayCell(date: string) {
  const cell = calendarRegion().querySelector<HTMLElement>(`[data-date="${date}"]`)
  if (!cell) throw new Error(`Sem célula do dia ${date}`)
  return within(cell)
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const LEGACY_CALENDAR_BODY = [
  'Gerado em: 2026-12-01',
  '',
  '| data | canal | título | consulta principal | intenção | tipo | motivo | notícia |',
  '|---|---|---|---|---|---|---|---|',
  '| 2026-12-03 | blog | Como medir SEO em 2026 | medir seo | informacional | conteúdo novo | Consulta perto do top 10 | — |',
  '| 2026-12-10 | site | Página de preços atualizada | preço do plano | transacional | atualização | Página perdeu posição | — |',
  '',
  '## Fontes',
  '- Retrato do Search Console de 2026-11-28',
].join('\n')

describe('SeoPage planning tab', () => {
  it('shows the prompt and the steps when nothing is saved', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const { user } = renderSeoTab({ tab: 'planejamento' })
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    const plan = getRegion(PLAN_REGION)
    expect(await plan.findByText('Nenhum calendário de posts gravado ainda')).toBeInTheDocument()
    for (const step of ['Copie o prompt', 'Cole no Claude Code', 'Atenda às perguntas do agente', 'Recarregue esta tela']) {
      expect(plan.getByText(step)).toBeInTheDocument()
    }
    expect(plan.getByText(new RegExp(`PUT .*/projects/${PROJECT_ID}/documents`))).toBeInTheDocument()

    await user.click(plan.getByRole('button', { name: COPY_LABEL }))
    expect(writeText).toHaveBeenCalledTimes(1)
    expect(writeText.mock.calls[0][0]).toContain(`/projects/${PROJECT_ID}/documents`)
    expect(plan.queryByRole('button', { name: POST_COPY_LABEL })).not.toBeInTheDocument()
  })

  it('shows a loading message while the document does not answer', async () => {
    let release: () => void = () => undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    renderSeoTab({
      tab: 'planejamento',
      routes: {
        ...buildCalendarRoutes(CALENDAR_BODY),
        [detailRoute]: async () => {
          await gate
          return { body: buildDocument(CALENDAR_BODY) }
        },
      },
    })

    expect(await getRegion(PLAN_REGION).findByText('Carregando o calendário')).toBeInTheDocument()

    release()
    expect(await getRegion(PLAN_REGION).findByRole('table', { name: 'Pauta do mês' })).toBeInTheDocument()
  })

  it('shows an error and retries until the plan appears', async () => {
    let status = 500
    const { user } = renderSeoTab({
      tab: 'planejamento',
      routes: {
        ...buildCalendarRoutes(CALENDAR_BODY),
        [detailRoute]: () =>
          status === 500
            ? { status, body: { error: { code: 'INTERNAL', message: 'Falhou' } } }
            : { body: buildDocument(CALENDAR_BODY) },
      },
    })

    const plan = getRegion(PLAN_REGION)
    expect(await plan.findByText('Não foi possível carregar o calendário')).toBeInTheDocument()

    status = 200
    await user.click(plan.getByRole('button', { name: 'Tentar de novo' }))

    expect(await plan.findByRole('table', { name: 'Pauta do mês' })).toBeInTheDocument()
  })

  it('shows the saved calendar with sources, gaps, plan and a new-generation card', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildCalendarRoutes(CALENDAR_BODY) })

    const plan = getRegion(PLAN_REGION)
    const table = await plan.findByRole('table', { name: 'Pauta do mês' })

    expect(plan.getByText('Gerado em 01/12/2026 · 1 de 2 gerados')).toBeInTheDocument()
    expect(plan.getByText('Retrato do Search Console de 2026-11-28')).toBeInTheDocument()
    expect(plan.getByText('Sem notícias verificadas dos últimos 14 dias')).toBeInTheDocument()
    const generatedRow = within(within(table).getByRole('row', { name: /Como medir SEO em 2026/ }))
    for (const text of ['03/12', 'gerado', 'medir seo', 'informacional', 'conteúdo novo', 'Consulta perto do top 10']) {
      expect(generatedRow.getByText(text)).toBeInTheDocument()
    }
    const pendingRow = within(within(table).getByRole('row', { name: /Guia de preços de ferramentas/ }))
    for (const text of ['10/12', 'não gerado', 'preço do plano', 'transacional', 'atualização', 'Página perdeu posição']) {
      expect(pendingRow.getByText(text)).toBeInTheDocument()
    }
    expect(generatedRow.queryByText('não gerado')).not.toBeInTheDocument()
    expect(pendingRow.queryByText('gerado')).not.toBeInTheDocument()
    expect(within(table).queryByText('Onde')).not.toBeInTheDocument()
    expect(plan.queryByText('Site')).not.toBeInTheDocument()

    expect(plan.getByRole('heading', { name: 'Gerar o calendário de novo' })).toBeInTheDocument()
    await waitFor(() => expect(plan.getByRole('button', { name: COPY_LABEL })).toBeInTheDocument())
    expect(plan.getByText(new RegExp(`PUT .*/projects/${PROJECT_ID}/documents`))).toBeInTheDocument()
    expect(plan.queryByText('Nenhum calendário de posts gravado ainda')).not.toBeInTheDocument()

    const badgeInPlan = within(table).getByRole('link', { name: 'notícia' })
    expect(badgeInPlan).toHaveAttribute('href', NEWS_URL)
    expect(within(table).getAllByRole('link', { name: 'notícia' })).toHaveLength(1)
    expect(within(table).getByRole('row', { name: /Guia de preços de ferramentas/ })).not.toHaveTextContent('notícia')
  })

  it('shows the post prompt next to the calendar prompt and copies the text with the status route of the project', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const { user } = renderSeoTab({ tab: 'planejamento', routes: buildCalendarRoutes(CALENDAR_BODY) })
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    const plan = getRegion(PLAN_REGION)
    expect(await plan.findByRole('heading', { name: 'Gerar um post do calendário' })).toBeInTheDocument()
    expect(plan.getByRole('heading', { name: 'Gerar o calendário de novo' })).toBeInTheDocument()
    expect(plan.getByText(new RegExp(`curl -sS -X PATCH .*/projects/${PROJECT_ID}/calendar/post-status`))).toBeInTheDocument()

    await user.click(plan.getByRole('button', { name: POST_COPY_LABEL }))

    expect(writeText).toHaveBeenCalledTimes(1)
    const copied: string = writeText.mock.calls[0][0]
    expect(copied).toContain(`/projects/${PROJECT_ID}/calendar/post-status`)
    expect(copied).toContain('jq -n --rawfile content posts/{slug}.md')
    expect(copied).toContain('generated:true,content:$content')
    expect(copied).not.toContain('{{')
  })

  it('gives "O que faltou" its own card with a heading, apart from the hot news and the plan cards', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildCalendarRoutes(CALENDAR_BODY) })

    const plan = getRegion(PLAN_REGION)
    await plan.findByRole('table', { name: 'Pauta do mês' })
    const missingCard = plan.getByRole('article', { name: MISSING_TITLE })
    const newsCard = plan.getByRole('article', { name: 'Notícias quentes' })
    const planCard = within(plan.getByRole('table', { name: 'Pauta do mês' }).closest('article') as HTMLElement)

    expect(within(missingCard).getByRole('heading', { level: 3, name: MISSING_TITLE })).toBeInTheDocument()
    expect(within(missingCard).getByText('Sem notícias verificadas dos últimos 14 dias')).toBeInTheDocument()
    expect(newsCard).not.toContainElement(missingCard)
    expect(missingCard).not.toContainElement(planCard.getByRole('heading', { name: 'Pauta do mês' }))
    expect(plan.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(
      expect.arrayContaining(['Notícias quentes', MISSING_TITLE, 'Pauta do mês']),
    )
  })

  it('counts the generated posts in the plan header', async () => {
    const allGenerated = CALENDAR_BODY.replace('| não gerado |', '| gerado |')
    renderSeoTab({ tab: 'planejamento', routes: buildCalendarRoutes(allGenerated) })

    expect(await getRegion(PLAN_REGION).findByText('Gerado em 01/12/2026 · 2 de 2 gerados')).toBeInTheDocument()
  })

  it('reads a calendar saved before the status column as all not generated', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildCalendarRoutes(LEGACY_CALENDAR_BODY) })

    const plan = getRegion(PLAN_REGION)
    const table = await plan.findByRole('table', { name: 'Pauta do mês' })

    expect(plan.getByText('Gerado em 01/12/2026 · 0 de 1 gerados')).toBeInTheDocument()
    expect(within(table).getByRole('row', { name: /Como medir SEO em 2026/ })).toHaveTextContent('não gerado')
  })

  it('leaves the site rows of an old calendar out of the plan and keeps the blog ones', async () => {
    renderSeoTab({ tab: 'planejamento', routes: buildCalendarRoutes(LEGACY_CALENDAR_BODY) })

    const table = await getRegion(PLAN_REGION).findByRole('table', { name: 'Pauta do mês' })

    expect(within(table).getAllByRole('row')).toHaveLength(2)
    expect(within(table).queryByText('Página de preços atualizada')).not.toBeInTheDocument()
  })

  it('shows a post of another month in the plan', async () => {
    const nextMonthPost =
      '| 2027-01-05 | Planejamento de janeiro | seo em janeiro | informacional | conteúdo novo | Início do ano | — | não gerado |'
    renderSeoTab({
      tab: 'planejamento',
      routes: buildCalendarRoutes(CALENDAR_BODY.replace(POST_WITHOUT_NEWS, `${POST_WITHOUT_NEWS}\n${nextMonthPost}`)),
    })

    const table = await getRegion(PLAN_REGION).findByRole('table', { name: 'Pauta do mês' })

    expect(within(table).getByRole('row', { name: /Planejamento de janeiro/ })).toHaveTextContent('05/01')
  })

  it('shows no gap alert when the document says "- nada" in the section of what was missing', async () => {
    renderSeoTab({
      tab: 'planejamento',
      routes: buildCalendarRoutes(CALENDAR_BODY.replace('- Sem notícias verificadas dos últimos 14 dias', '- nada')),
    })

    const plan = getRegion(PLAN_REGION)
    await plan.findByRole('table', { name: 'Pauta do mês' })

    expect(plan.queryByText(MISSING_TITLE)).not.toBeInTheDocument()
    expect(plan.queryByText('nada')).not.toBeInTheDocument()
    expect(plan.getByText('Retrato do Search Console de 2026-11-28')).toBeInTheDocument()
  })

  it('warns that the document is out of format and shows its text', async () => {
    const brokenBody = 'Calendário em texto livre, sem tabela'
    renderSeoTab({ tab: 'planejamento', routes: buildCalendarRoutes(brokenBody) })

    const plan = getRegion(PLAN_REGION)

    expect(await plan.findByText('Calendário fora do formato: gere de novo pelo prompt')).toBeInTheDocument()
    expect(plan.getByText(brokenBody)).toBeInTheDocument()
    expect(screen.queryByRole('table', { name: 'Pauta do mês' })).not.toBeInTheDocument()
  })
})

describe('SeoPage calendar tab', () => {
  it('shows a pointer to the planning tab when nothing is saved', async () => {
    renderSeoTab()

    const calendar = getRegion(CALENDAR_REGION)
    expect(await calendar.findByText('Ainda não há calendário.')).toBeInTheDocument()
    expect(calendar.getByRole('link', { name: 'Gerar o calendário em Planejamento' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/channels/seo/planejamento`,
    )
  })

  it('shows a loading message while the document does not answer', async () => {
    let release: () => void = () => undefined
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    renderSeoTab({
      routes: {
        ...buildCalendarRoutes(CALENDAR_BODY),
        [detailRoute]: async () => {
          await gate
          return { body: buildDocument(CALENDAR_BODY) }
        },
      },
    })

    expect(await getRegion(CALENDAR_REGION).findByText('Carregando o calendário')).toBeInTheDocument()

    release()
    expect(await getRegion(CALENDAR_REGION).findByRole('heading', { name: 'Dezembro de 2026 · 2 posts' })).toBeInTheDocument()
  })

  it('draws each post of the month in its day with the generated seal, and the news badge only where there is news', async () => {
    renderSeoTab({ routes: buildCalendarRoutes(CALENDAR_BODY) })

    const calendar = getRegion(CALENDAR_REGION)
    expect(await calendar.findByRole('heading', { name: 'Dezembro de 2026 · 2 posts' })).toBeInTheDocument()
    const generatedDay = readDayCell('2026-12-03')
    const pendingDay = readDayCell('2026-12-10')
    expect(generatedDay.getByText('Como medir SEO em 2026')).toBeInTheDocument()
    expect(generatedDay.getByText('gerado')).toBeInTheDocument()
    expect(generatedDay.queryByText('não gerado')).not.toBeInTheDocument()
    expect(generatedDay.queryByText('Guia de preços de ferramentas')).not.toBeInTheDocument()
    expect(pendingDay.getByText('Guia de preços de ferramentas')).toBeInTheDocument()
    expect(pendingDay.getByText('não gerado')).toBeInTheDocument()
    expect(pendingDay.queryByText('Como medir SEO em 2026')).not.toBeInTheDocument()
    const badgesInGrid = calendar.getAllByRole('link', { name: 'notícia' })
    expect(badgesInGrid).toHaveLength(1)
    expect(badgesInGrid[0]).toHaveAttribute('href', NEWS_URL)
  })

  it('draws only the blog posts of an old calendar in the grid', async () => {
    renderSeoTab({ routes: buildCalendarRoutes(LEGACY_CALENDAR_BODY) })

    const calendar = getRegion(CALENDAR_REGION)

    expect(await calendar.findByRole('heading', { name: 'Dezembro de 2026 · 1 post' })).toBeInTheDocument()
    expect(readDayCell('2026-12-03').getByText('não gerado')).toBeInTheDocument()
    expect(calendar.queryByText('Página de preços atualizada')).not.toBeInTheDocument()
  })

  it('leaves a post of another month out of the month grid', async () => {
    const nextMonthPost =
      '| 2027-01-05 | Planejamento de janeiro | seo em janeiro | informacional | conteúdo novo | Início do ano | — | não gerado |'
    renderSeoTab({ routes: buildCalendarRoutes(CALENDAR_BODY.replace(POST_WITHOUT_NEWS, `${POST_WITHOUT_NEWS}\n${nextMonthPost}`)) })

    const calendar = getRegion(CALENDAR_REGION)

    expect(await calendar.findByRole('heading', { name: 'Dezembro de 2026 · 3 posts' })).toBeInTheDocument()
    expect(calendar.queryByText('Planejamento de janeiro')).not.toBeInTheDocument()
    expect(readDayCell('2026-12-03').getByText('Como medir SEO em 2026')).toBeInTheDocument()
  })

  it('writes "1 post" in the month label when the calendar has a single post', async () => {
    renderSeoTab({ routes: buildCalendarRoutes(CALENDAR_BODY.replace(`${POST_WITHOUT_NEWS}\n`, '')) })

    expect(await getRegion(CALENDAR_REGION).findByRole('heading', { name: 'Dezembro de 2026 · 1 post' })).toBeInTheDocument()
  })

  it('warns that the document is out of format without showing its text', async () => {
    const brokenBody = 'Calendário em texto livre, sem tabela'
    renderSeoTab({ routes: buildCalendarRoutes(brokenBody) })

    const calendar = getRegion(CALENDAR_REGION)

    expect(await calendar.findByText('Calendário fora do formato: gere de novo pelo prompt')).toBeInTheDocument()
    expect(calendar.queryByText(brokenBody)).not.toBeInTheDocument()
  })
})
