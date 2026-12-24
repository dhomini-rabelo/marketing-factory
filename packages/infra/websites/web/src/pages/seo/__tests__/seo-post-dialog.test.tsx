import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Document } from '@/api/models/document'
import type { CalendarPostImage } from '@/api/models/calendar-post'
import { API_ROUTES } from '@/api/routes'
import { API_URL } from '@/core/config'
import type { MockRoutes } from '@/__tests__/utils/mock-api'
import { POST_CALENDAR_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import { getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'

const PROJECT_ID = 'p1'
const SLUG = 'calendario-de-posts'
const CALENDAR_REGION = 'Calendário (blog)'
const PLAN_REGION = 'Planejamento de posts'
const NEWS_URL = 'https://noticias.exemplo.com/mudanca-no-google'
const GENERATED_TITLE = 'Como medir SEO em 2026'
const OLDER_TITLE = 'Checklist de SEO técnico'
const PENDING_TITLE = 'Guia de preços de ferramentas'
const NO_TEXT_TITLE = 'Post sem texto enviado'

const postsRoute = `GET ${API_ROUTES.calendarPosts.list(PROJECT_ID)}`

const HEADER = '| data | título | consulta principal | intenção | tipo | motivo | notícia | status |'
const CALENDAR_BODY = [
  'Gerado em: 2026-12-01',
  '',
  HEADER,
  '|---|---|---|---|---|---|---|---|',
  `| 2026-12-03 | ${GENERATED_TITLE} | medir seo | informacional | conteúdo novo | Consulta perto do top 10 | ${NEWS_URL} | gerado |`,
  `| 2026-12-01 | ${OLDER_TITLE} | seo técnico | informacional | conteúdo novo | Motivo | — | gerado |`,
  `| 2026-12-07 | ${NO_TEXT_TITLE} | sem texto | informacional | conteúdo novo | Motivo | — | gerado |`,
  `| 2026-12-10 | ${PENDING_TITLE} | preço do plano | transacional | atualização | Página perdeu posição | — | não gerado |`,
].join('\n')

const POST_TEXT = [
  '---',
  'title: "Como medir SEO em 2026"',
  'meta_description: "Aprenda a medir o SEO do seu site em 2026."',
  '---',
  '',
  '# Como medir SEO em 2026',
  '',
  'Parágrafo de abertura do post.',
].join('\n')

function buildDocument(): Document {
  return {
    slug: SLUG,
    title: POST_CALENDAR_DOCUMENT_TITLE,
    description: 'Calendário',
    body: CALENDAR_BODY,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  }
}

type SavedPostInput = { date: string; title: string; content: string; images?: CalendarPostImage[] }

function buildRoutes(posts: SavedPostInput[] = []): MockRoutes {
  const { slug, title, description, updatedAt } = buildDocument()
  return {
    [`GET ${API_ROUTES.documents.list(PROJECT_ID)}`]: { body: { documents: [{ slug, title, description, updatedAt }] } },
    [`GET ${API_ROUTES.documents.detail(PROJECT_ID, SLUG)}`]: { body: buildDocument() },
    [postsRoute]: {
      body: { posts: posts.map((post) => ({ images: [], ...post, updatedAt: '2026-12-03T10:00:00.000Z' })) },
    },
  }
}

const SAVED_POSTS = [
  { date: '2026-12-03', title: GENERATED_TITLE, content: POST_TEXT },
  { date: '2026-12-01', title: OLDER_TITLE, content: '# Checklist' },
]


async function openFromGrid(title: string) {
  const grid = getRegion(CALENDAR_REGION)
  await grid.findByRole('heading', { name: /Dezembro de 2026/ })
  return grid.getAllByRole('button', { name: new RegExp(title) })[0]
}

describe('SeoPage post dialog', () => {
  it('shows the rendered text without the front matter and the meta description in a small box', async () => {
    const { user, requestsTo } = renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })

    await user.click(await openFromGrid(GENERATED_TITLE))

    const dialog = await screen.findByRole('dialog', { name: `Post: ${GENERATED_TITLE}` })
    expect(within(dialog).getByRole('heading', { level: 3, name: GENERATED_TITLE })).toBeInTheDocument()
    expect(within(dialog).getByText('03/12/2026')).toBeInTheDocument()
    expect(within(dialog).getByText('gerado')).toBeInTheDocument()
    expect(await within(dialog).findByText('Parágrafo de abertura do post.')).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { level: 1, name: GENERATED_TITLE })).toBeInTheDocument()
    expect(dialog).not.toHaveTextContent('meta_description')
    expect(dialog).not.toHaveTextContent('title: "Como medir SEO em 2026"')
    const metaBox = within(dialog).getByRole('region', { name: 'Descrição para o Google' })
    expect(metaBox).toHaveTextContent('Aprenda a medir o SEO do seu site em 2026.')
    expect(requestsTo('GET', API_ROUTES.calendarPosts.list(PROJECT_ID)).length).toBeGreaterThan(0)
  })

  it('does not show the meta description box when the text has no meta description', async () => {
    const { user } = renderSeoTab({ routes: buildRoutes([{ date: '2026-12-03', title: GENERATED_TITLE, content: '# Só o texto' }]) })

    await user.click(await openFromGrid(GENERATED_TITLE))

    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByRole('heading', { level: 1, name: 'Só o texto' })).toBeInTheDocument()
    expect(within(dialog).queryByText('Descrição para o Google')).not.toBeInTheDocument()
  })

  it('says the post was not generated without asking the API for the texts', async () => {
    const { user, requestsTo } = renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })
    await getRegion(CALENDAR_REGION).findByRole('heading', { name: /Dezembro de 2026/ })
    await waitFor(() => expect(requestsTo('GET', API_ROUTES.calendarPosts.list(PROJECT_ID))).toHaveLength(1))

    await user.click(await openFromGrid(PENDING_TITLE))

    const dialog = await screen.findByRole('dialog', { name: `Post: ${PENDING_TITLE}` })
    expect(within(dialog).getByText('Este post ainda não foi gerado.')).toBeInTheDocument()
    expect(within(dialog).getByText('não gerado')).toBeInTheDocument()
    expect(requestsTo('GET', API_ROUTES.calendarPosts.list(PROJECT_ID))).toHaveLength(1)
  })

  it('says a generated post has no text saved when the API does not have it', async () => {
    const { user } = renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })

    await user.click(await openFromGrid(NO_TEXT_TITLE))

    const dialog = await screen.findByRole('dialog', { name: `Post: ${NO_TEXT_TITLE}` })
    expect(
      await within(dialog).findByText('Este post está marcado como gerado, mas o texto não foi enviado ao app.'),
    ).toBeInTheDocument()
  })

  it('shows an error and loads the text again on retry', async () => {
    let status = 500
    const routes = buildRoutes(SAVED_POSTS)
    routes[postsRoute] = () =>
      status === 500
        ? { status, body: { error: { code: 'INTERNAL', message: 'Falhou' } } }
        : { body: { posts: [{ ...SAVED_POSTS[0], updatedAt: '2026-12-03T10:00:00.000Z' }] } }
    const { user } = renderSeoTab({ routes })

    await user.click(await openFromGrid(GENERATED_TITLE))

    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText('Não foi possível carregar o texto do post. Tente de novo.')).toBeInTheDocument()

    status = 200
    await user.click(within(dialog).getByRole('button', { name: 'Tentar de novo' }))

    expect(await within(dialog).findByText('Parágrafo de abertura do post.')).toBeInTheDocument()
  })

  it('closes with Escape, with a click outside and with the close button', async () => {
    const { user } = renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })

    await user.click(await openFromGrid(GENERATED_TITLE))
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(await openFromGrid(GENERATED_TITLE))
    await screen.findByRole('dialog')
    await user.click(document.body)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(await openFromGrid(GENERATED_TITLE))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Fechar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps the dialog open when the click happens inside it', async () => {
    const { user } = renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })

    await user.click(await openFromGrid(GENERATED_TITLE))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('heading', { level: 3, name: GENERATED_TITLE }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('opens the same dialog from a row of the plan and not from the news badge of the row', async () => {
    const { user } = renderSeoTab({ tab: 'planejamento', routes: buildRoutes(SAVED_POSTS) })

    const plan = getRegion(PLAN_REGION)
    const table = await plan.findByRole('table', { name: 'Pauta do mês' })
    const row = within(table).getByRole('row', { name: new RegExp(GENERATED_TITLE) })

    row.querySelector('a')?.addEventListener('click', (event) => event.preventDefault())
    await user.click(within(row).getByRole('link', { name: 'notícia' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(within(row).getByText('medir seo'))
    expect(await screen.findByRole('dialog', { name: `Post: ${GENERATED_TITLE}` })).toBeInTheDocument()
    expect(await screen.findByText('Parágrafo de abertura do post.')).toBeInTheDocument()
  })

  it('opens the dialog from the title button of a plan row with the keyboard', async () => {
    const { user } = renderSeoTab({ tab: 'planejamento', routes: buildRoutes(SAVED_POSTS) })

    const table = await getRegion(PLAN_REGION).findByRole('table', { name: 'Pauta do mês' })
    within(table).getByRole('button', { name: PENDING_TITLE }).focus()
    await user.keyboard('{Enter}')

    expect(await screen.findByRole('dialog', { name: `Post: ${PENDING_TITLE}` })).toBeInTheDocument()
  })
})

describe('SeoPage generated posts list', () => {
  it('lists the generated posts, most recent first, with the text indicator of each one', async () => {
    renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })

    const list = await screen.findByRole('article', { name: 'Posts gerados' })
    expect(within(list).getByRole('heading', { level: 3, name: 'Posts gerados' })).toBeInTheDocument()

    await waitFor(() => expect(within(list).getAllByText('com texto')).toHaveLength(2))
    const items = within(list).getAllByRole('button')
    expect(items.map((item) => item.textContent)).toEqual([
      `07/12${NO_TEXT_TITLE}sem texto`,
      `03/12${GENERATED_TITLE}com texto`,
      `01/12${OLDER_TITLE}com texto`,
    ])
    expect(within(list).queryByText(PENDING_TITLE)).not.toBeInTheDocument()
  })

  it('sits below the month grid', async () => {
    renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })

    const list = await screen.findByRole('article', { name: 'Posts gerados' })
    const grid = getRegion(CALENDAR_REGION).getByRole('heading', { name: /Dezembro de 2026/ })

    expect(grid.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows no indicator while the texts did not load', async () => {
    const routes = buildRoutes(SAVED_POSTS)
    routes[postsRoute] = { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } }
    renderSeoTab({ routes })

    const list = await screen.findByRole('article', { name: 'Posts gerados' })
    expect(within(list).getByText(GENERATED_TITLE)).toBeInTheDocument()
    expect(within(list).queryByText('com texto')).not.toBeInTheDocument()
    expect(within(list).queryByText('sem texto')).not.toBeInTheDocument()
  })

  it('opens the dialog of the clicked item', async () => {
    const { user } = renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })

    const list = await screen.findByRole('article', { name: 'Posts gerados' })
    await user.click(within(list).getByRole('button', { name: new RegExp(OLDER_TITLE) }))

    const dialog = await screen.findByRole('dialog', { name: `Post: ${OLDER_TITLE}` })
    expect(await within(dialog).findByRole('heading', { level: 1, name: 'Checklist' })).toBeInTheDocument()
  })

  it('says no post was generated when every row is pending', async () => {
    const routes = buildRoutes()
    const pendingBody = CALENDAR_BODY.replaceAll('| gerado |', '| não gerado |')
    routes[`GET ${API_ROUTES.documents.detail(PROJECT_ID, SLUG)}`] = { body: { ...buildDocument(), body: pendingBody } }
    renderSeoTab({ routes })

    const list = await screen.findByRole('article', { name: 'Posts gerados' })

    expect(within(list).getByText('Nenhum post gerado ainda.')).toBeInTheDocument()
    expect(within(list).queryByRole('button')).not.toBeInTheDocument()
  })
})

const COVER_PROMPT = 'Flat vector illustration of a calm office desk, soft teal palette, 16:9'
const BODY_PROMPT = 'Flat vector illustration of a dashboard on a laptop, soft teal palette, 16:9'

const IMAGES_SECTION = [
  '## Imagens do post',
  '',
  '### Imagem 1: capa',
  '- Onde entra: capa do post',
  '- Texto alternativo: Mesa de trabalho organizada com um notebook aberto',
  `- Prompt: ${COVER_PROMPT}`,
  '',
  '### Imagem 2: painel de métricas',
  '- Onde entra: depois do título "Como ler o painel"',
  '- Texto alternativo: Painel de métricas em um notebook',
  `- Prompt: ${BODY_PROMPT}`,
].join('\n')

const TEXT_WITH_IMAGES = `${POST_TEXT}\n\n${IMAGES_SECTION}\n`

function stubClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  return writeText
}

describe('SeoPage post dialog image prompts', () => {
  it('shows the text before the section as Markdown and one card per image after it', async () => {
    const { user } = renderSeoTab({
      routes: buildRoutes([{ date: '2026-12-03', title: GENERATED_TITLE, content: TEXT_WITH_IMAGES }]),
    })

    await user.click(await openFromGrid(GENERATED_TITLE))

    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText('Parágrafo de abertura do post.')).toBeInTheDocument()
    const panel = within(dialog).getByRole('region', { name: 'Imagens do post' })
    expect(within(panel).getAllByRole('article')).toHaveLength(2)
    const cover = within(panel).getByRole('article', { name: 'Imagem 1: capa' })
    expect(cover).toHaveTextContent('Onde entra: capa do post')
    expect(cover).toHaveTextContent('Texto alternativo: Mesa de trabalho organizada com um notebook aberto')
    expect(within(cover).getByText(COVER_PROMPT)).toBeInTheDocument()
    const bodyImage = within(panel).getByRole('article', { name: 'Imagem 2: painel de métricas' })
    expect(bodyImage).toHaveTextContent('Onde entra: depois do título "Como ler o painel"')
    expect(within(bodyImage).getByText(BODY_PROMPT)).toBeInTheDocument()
    expect(within(dialog).queryByRole('heading', { level: 2, name: 'Imagens do post' })).not.toBeInTheDocument()
  })

  it('copies the prompt of the clicked card only and shows Copiado on that card', async () => {
    const { user } = renderSeoTab({
      routes: buildRoutes([{ date: '2026-12-03', title: GENERATED_TITLE, content: TEXT_WITH_IMAGES }]),
    })
    const writeText = stubClipboard()
    await user.click(await openFromGrid(GENERATED_TITLE))

    const panel = await screen.findByRole('region', { name: 'Imagens do post' })
    const bodyImage = within(panel).getByRole('article', { name: 'Imagem 2: painel de métricas' })
    await user.click(within(bodyImage).getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledTimes(1)
    expect(writeText).toHaveBeenCalledWith(BODY_PROMPT)
    expect(await within(bodyImage).findByRole('button', { name: 'Copiado' })).toBeInTheDocument()
    expect(within(panel).getAllByRole('button', { name: 'Copiar prompt' })).toHaveLength(1)
  })

  it('does not show the panel when the text has no image section', async () => {
    const { user } = renderSeoTab({ routes: buildRoutes(SAVED_POSTS) })

    await user.click(await openFromGrid(GENERATED_TITLE))

    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText('Parágrafo de abertura do post.')).toBeInTheDocument()
    expect(within(dialog).queryByRole('region', { name: 'Imagens do post' })).not.toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
  })

  it('renders a section without Prompt as plain Markdown, without a panel and without breaking', async () => {
    const malformed = `${POST_TEXT}\n\n## Imagens do post\n\n### Imagem 1: capa\n- Onde entra: capa do post\n`
    const { user } = renderSeoTab({
      routes: buildRoutes([{ date: '2026-12-03', title: GENERATED_TITLE, content: malformed }]),
    })

    await user.click(await openFromGrid(GENERATED_TITLE))

    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText('Parágrafo de abertura do post.')).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { level: 2, name: 'Imagens do post' })).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { level: 3, name: 'Imagem 1: capa' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('region', { name: 'Imagens do post' })).not.toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
  })
})

const SCREENSHOT_SECTION = [
  '## Imagens do post',
  '',
  '### Imagem 1: capa',
  '- Tipo: gerada',
  '- Onde entra: capa do post',
  '- Texto alternativo: Mesa de trabalho organizada com um notebook aberto',
  `- Prompt: ${COVER_PROMPT}`,
  '',
  '### Imagem 2: tela do relatório',
  '- Tipo: captura',
  '- Onde entra: depois do título "Como funciona"',
  '- Texto alternativo: Relatório de reunião aberto no Cally',
  '- Tela: Relatórios, aba Resumo (/relatorios)',
  '- Mostrar: o resumo de uma reunião de teste, sem e-mail de cliente',
].join('\n')

describe('SeoPage post dialog image types', () => {
  async function openMixedPanel() {
    const rendered = renderSeoTab({
      routes: buildRoutes([
        { date: '2026-12-03', title: GENERATED_TITLE, content: `${POST_TEXT}\n\n${SCREENSHOT_SECTION}\n` },
      ]),
    })
    const writeText = stubClipboard()
    await rendered.user.click(await openFromGrid(GENERATED_TITLE))
    const panel = await screen.findByRole('region', { name: 'Imagens do post' })

    return { user: rendered.user, writeText, panel }
  }

  it('gives a generated card the raw prompt and the generator prompt buttons and no Claude Code button', async () => {
    const { panel } = await openMixedPanel()

    const cover = within(panel).getByRole('article', { name: 'Imagem 1: capa' })
    expect(within(cover).getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
    expect(within(cover).getByRole('button', { name: 'Copiar prompt gerador' })).toBeInTheDocument()
    expect(within(cover).queryByRole('button', { name: 'Copiar prompt Claude Code' })).not.toBeInTheDocument()
    expect(within(cover).queryByText('Captura de tela')).not.toBeInTheDocument()
  })

  it('copies the full generator instruction with the prompt and the alternative text, and shows Copiado on that button only', async () => {
    const { user, writeText, panel } = await openMixedPanel()
    const cover = within(panel).getByRole('article', { name: 'Imagem 1: capa' })

    await user.click(within(cover).getByRole('button', { name: 'Copiar prompt gerador' }))

    expect(writeText).toHaveBeenCalledTimes(1)
    const copied = writeText.mock.calls[0][0] as string
    expect(copied).toContain(COVER_PROMPT)
    expect(copied).toContain('Mesa de trabalho organizada com um notebook aberto')
    expect(copied).toContain('Formato 16:9')
    expect(await within(cover).findByRole('button', { name: 'Copiado' })).toBeInTheDocument()
    expect(within(cover).getByRole('button', { name: 'Copiar prompt' })).toBeInTheDocument()
  })

  it('still copies the raw prompt from the generated card', async () => {
    const { user, writeText, panel } = await openMixedPanel()
    const cover = within(panel).getByRole('article', { name: 'Imagem 1: capa' })

    await user.click(within(cover).getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledWith(COVER_PROMPT)
  })

  it('shows a screenshot card with its label, screen and what to show, and only the Claude Code button', async () => {
    const { panel } = await openMixedPanel()

    const card = within(panel).getByRole('article', { name: 'Imagem 2: tela do relatório' })
    expect(within(card).getByText('Captura de tela')).toBeInTheDocument()
    expect(card).toHaveTextContent('Tela: Relatórios, aba Resumo (/relatorios)')
    expect(card).toHaveTextContent('Mostrar: o resumo de uma reunião de teste, sem e-mail de cliente')
    expect(card).toHaveTextContent('Texto alternativo: Relatório de reunião aberto no Cally')
    expect(within(card).getByRole('button', { name: 'Copiar prompt Claude Code' })).toBeInTheDocument()
    expect(within(card).queryByRole('button', { name: 'Copiar prompt' })).not.toBeInTheDocument()
    expect(within(card).queryByRole('button', { name: 'Copiar prompt gerador' })).not.toBeInTheDocument()
  })

  it('copies the Claude Code instruction built from the screenshot card', async () => {
    const { user, writeText, panel } = await openMixedPanel()
    const card = within(panel).getByRole('article', { name: 'Imagem 2: tela do relatório' })

    await user.click(within(card).getByRole('button', { name: 'Copiar prompt Claude Code' }))

    const copied = writeText.mock.calls[0][0] as string
    expect(copied).toContain('Tela a capturar: Relatórios, aba Resumo (/relatorios)')
    expect(copied).toContain('o resumo de uma reunião de teste, sem e-mail de cliente')
    expect(copied).toContain('prints-do-post/tela-do-relatorio.png')
    expect(copied).toContain('NUNCA rode contra produção')
    expect(await within(card).findByRole('button', { name: 'Copiado' })).toBeInTheDocument()
  })

  it('falls back to Markdown when a screenshot card has no Tela', async () => {
    const malformed = SCREENSHOT_SECTION.replace(/- Tela: .*\n/, '')
    const { user } = renderSeoTab({
      routes: buildRoutes([{ date: '2026-12-03', title: GENERATED_TITLE, content: `${POST_TEXT}\n\n${malformed}\n` }]),
    })
    await user.click(await openFromGrid(GENERATED_TITLE))

    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByRole('heading', { level: 2, name: 'Imagens do post' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('region', { name: 'Imagens do post' })).not.toBeInTheDocument()
  })

  it('counts screenshot cards in the list counter', async () => {
    renderSeoTab({
      routes: buildRoutes([
        { date: '2026-12-03', title: GENERATED_TITLE, content: `${POST_TEXT}\n\n${SCREENSHOT_SECTION}\n` },
      ]),
    })

    const list = await screen.findByRole('article', { name: 'Posts gerados' })

    await waitFor(() => expect(within(list).getByText('com texto')).toBeInTheDocument())
    expect(within(list).getByRole('button', { name: new RegExp(GENERATED_TITLE) })).toHaveTextContent('2 imagens')
  })
})

describe('SeoPage generated posts list image count', () => {
  it('shows the number of image prompts next to the text indicator only for posts that have them', async () => {
    renderSeoTab({
      routes: buildRoutes([
        { date: '2026-12-03', title: GENERATED_TITLE, content: TEXT_WITH_IMAGES },
        { date: '2026-12-01', title: OLDER_TITLE, content: '# Checklist' },
      ]),
    })

    const list = await screen.findByRole('article', { name: 'Posts gerados' })

    await waitFor(() => expect(within(list).getAllByText('com texto')).toHaveLength(2))
    const withImages = within(list).getByRole('button', { name: new RegExp(GENERATED_TITLE) })
    expect(withImages).toHaveTextContent('com texto2 imagens')
    expect(within(list).getByRole('button', { name: new RegExp(OLDER_TITLE) })).not.toHaveTextContent('image')
  })

  it('does not count the images of a malformed section', async () => {
    const malformed = `${POST_TEXT}\n\n## Imagens do post\n\n### Imagem 1: capa\n- Onde entra: capa do post\n`
    renderSeoTab({ routes: buildRoutes([{ date: '2026-12-03', title: GENERATED_TITLE, content: malformed }]) })

    const list = await screen.findByRole('article', { name: 'Posts gerados' })

    await waitFor(() => expect(within(list).getByText('com texto')).toBeInTheDocument())
    expect(within(list).queryByText(/imagen|imagem/)).not.toBeInTheDocument()
  })
})

describe('SeoPage post dialog saved images', () => {
  const SAVED_COVER: CalendarPostImage = { slot: 1, mime: 'image/png', size: 2048 }
  const COVER_ALT = 'Mesa de trabalho organizada com um notebook aberto'
  const MIXED_TEXT = `${POST_TEXT}\n\n${SCREENSHOT_SECTION}\n`

  async function openPanel(images: CalendarPostImage[]) {
    const rendered = renderSeoTab({
      routes: buildRoutes([{ date: '2026-12-03', title: GENERATED_TITLE, content: MIXED_TEXT, images }]),
    })
    const writeText = stubClipboard()
    await rendered.user.click(await openFromGrid(GENERATED_TITLE))
    const panel = await screen.findByRole('region', { name: 'Imagens do post' })

    return { user: rendered.user, writeText, panel }
  }

  it('shows the saved image in the card of its slot, from the API, with the alternative text', async () => {
    const { panel } = await openPanel([SAVED_COVER])

    const cover = within(panel).getByRole('article', { name: 'Imagem 1: capa' })
    const picture = within(cover).getByRole('img', { name: COVER_ALT })
    const url = new URL(picture.getAttribute('src') ?? '')
    expect(`${url.origin}${url.pathname}`).toBe(`${API_URL}${API_ROUTES.calendarPosts.images(PROJECT_ID)}`)
    expect(url.searchParams.get('date')).toBe('2026-12-03')
    expect(url.searchParams.get('title')).toBe(GENERATED_TITLE)
    expect(url.searchParams.get('slot')).toBe('1')
  })

  it('leaves the other cards without an image', async () => {
    const { panel } = await openPanel([SAVED_COVER])

    const screenshotCard = within(panel).getByRole('article', { name: 'Imagem 2: tela do relatório' })
    expect(within(screenshotCard).queryByRole('img')).not.toBeInTheDocument()
  })

  it('shows no image when the post has none saved', async () => {
    const { panel } = await openPanel([])

    expect(within(panel).queryByRole('img')).not.toBeInTheDocument()
  })

  it('puts the upload and check commands, filled with host, project, date, title and slot, in the generator prompt', async () => {
    const { user, writeText, panel } = await openPanel([])
    const cover = within(panel).getByRole('article', { name: 'Imagem 1: capa' })

    await user.click(within(cover).getByRole('button', { name: 'Copiar prompt gerador' }))

    const copied = writeText.mock.calls[0][0] as string
    expect(copied).toContain(`-X POST ${API_URL}/projects/${PROJECT_ID}/calendar/post-images`)
    expect(copied).toContain(`--form-string 'title=${GENERATED_TITLE}'`)
    expect(copied).toContain("--form-string 'date=2026-12-03'")
    expect(copied).toContain("--form-string 'slot=1'")
    expect(copied).toContain(`-G -o /dev/null -w '%{http_code} %{content_type}\\n' ${API_URL}/projects/${PROJECT_ID}/calendar/post-images`)
  })

  it('puts the upload of the saved print in the Claude Code prompt, with the slot of its card', async () => {
    const { user, writeText, panel } = await openPanel([])
    const card = within(panel).getByRole('article', { name: 'Imagem 2: tela do relatório' })

    await user.click(within(card).getByRole('button', { name: 'Copiar prompt Claude Code' }))

    const copied = writeText.mock.calls[0][0] as string
    expect(copied).toContain("-F 'file=@prints-do-post/tela-do-relatorio.png;type=image/png'")
    expect(copied).toContain("--form-string 'slot=2'")
    expect(copied).toContain(`--form-string 'title=${GENERATED_TITLE}'`)
  })

  it('keeps the raw prompt button free of the upload commands', async () => {
    const { user, writeText, panel } = await openPanel([])
    const cover = within(panel).getByRole('article', { name: 'Imagem 1: capa' })

    await user.click(within(cover).getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledWith(COVER_PROMPT)
  })
})
