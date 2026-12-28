import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Channel } from '@/api/models/channel-analysis'
import { InstagramAnswerState } from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { letQueriesRender } from '@/__tests__/utils/hold-second-reply'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { InstagramPage } from '@/pages/instagram/page'
import {
  buildInstagramAnswer,
  buildInstagramAnswers,
  buildInstagramCollectedLinks,
  buildInstagramCollectionProgress,
  buildInstagramCollectionSummary,
  buildInstagramLibrary,
  buildInstagramSummaryResponse,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const PAGE_PATH = `/projects/${PROJECT_ID}/channels/instagram`
const RATIONALE = 'Os concorrentes publicam pouco.'
const EMPTY_TEXT = /Nenhuma pesquisa avançada do Instagram gravada ainda\./

const collectionsRoute = `GET ${API_ROUTES.instagram.collections(PROJECT_ID)}`
const analysisRoute = `GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.INSTAGRAM)}`
const competitorsRoute = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`

const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
const neverReplies = () => new Promise<never>(() => undefined)

const olderCollection = buildInstagramCollectionSummary({ id: 'older', isLatest: false })
const latestCollection = buildInstagramCollectionSummary({ id: 'latest', isLatest: true })

function buildCollectionRoutes(collectionId: string): MockRoutes {
  return {
    [`GET ${API_ROUTES.instagram.collection(PROJECT_ID, collectionId)}`]: { body: buildInstagramCollectionProgress() },
    [`GET ${API_ROUTES.instagram.library(PROJECT_ID, collectionId)}`]: { body: buildInstagramLibrary() },
    [`GET ${API_ROUTES.instagram.links(PROJECT_ID, collectionId)}`]: { body: buildInstagramCollectedLinks() },
    [`GET ${API_ROUTES.instagram.answers(PROJECT_ID, collectionId)}`]: { body: { answers: [] } },
    [`GET ${API_ROUTES.instagram.summary(PROJECT_ID, collectionId)}`]: { body: { summary: null } },
  }
}

const collectedRoutes: MockRoutes = {
  [collectionsRoute]: { body: { collections: [olderCollection, latestCollection] } },
  [competitorsRoute]: { body: { approval: 'approved', competitors: [] } },
  ...buildCollectionRoutes('older'),
  ...buildCollectionRoutes('latest'),
}

const analysisRoutes: MockRoutes = {
  [analysisRoute]: {
    body: {
      channel: Channel.INSTAGRAM,
      partial: false,
      score: 4,
      rationale: RATIONALE,
      bestContent: { type: 'Vídeo curto', evidence: 'Muitas visualizações.', basis: 'fact' },
      findings: [],
      collectedAt: '2026-03-15T12:00:00.000Z',
    },
  },
  [competitorsRoute]: { body: { approval: 'approved', competitors: [] } },
}

function AddressProbe() {
  const { pathname, search, hash } = useLocation()
  return (
    <>
      <span data-testid="address-search">{search}</span>
      <span data-testid="current-path">{pathname + search + hash}</span>
    </>
  )
}

function renderInstagramPage(routes: MockRoutes, path = '') {
  const api = mockApi(routes)
  const view = renderWithProviders(
    <Routes>
      <Route
        path="/projects/:projectId/channels/instagram/:tab?"
        element={
          <>
            <InstagramPage />
            <AddressProbe />
          </>
        }
      />
    </Routes>,
    { initialEntry: `${PAGE_PATH}${path}` },
  )
  return { ...view, ...api }
}

function getShownCollectionId(container: HTMLElement) {
  return container.querySelector('[data-collection]')?.getAttribute('data-collection')
}

describe('InstagramPage', () => {
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('should open on the advanced research tab with the two tabs under a single title', async () => {
    renderInstagramPage({ [collectionsRoute]: { body: { collections: [] } } })

    expect(await screen.findByText(EMPTY_TEXT)).toBeInTheDocument()
    const tabs = within(screen.getByRole('navigation', { name: 'Abas do Instagram' }))
    expect(tabs.getByRole('link', { name: 'Pesquisa avançada' })).toHaveAttribute('aria-current', 'page')
    expect(tabs.getByRole('link', { name: 'Pesquisa inicial' })).not.toHaveAttribute('aria-current')
    expect(tabs.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Pesquisa avançada', '/projects/p1/channels/instagram/pesquisa-avancada'],
      ['Pesquisa inicial', '/projects/p1/channels/instagram/pesquisa-inicial'],
    ])
    expect(screen.getAllByRole('heading', { level: 1, name: 'Instagram' })).toHaveLength(1)
  })

  it('should show the loading state while the collections are on their way', () => {
    renderInstagramPage({ [collectionsRoute]: neverReplies })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando a pesquisa...')
  })

  it('should show the error state and recover on retry', async () => {
    let attempts = 0
    const view = renderInstagramPage({
      [collectionsRoute]: () => (++attempts === 1 ? serverError : { body: { collections: [] } }),
    })

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Não foi possível carregar a pesquisa.')

    await view.user.click(within(alert).getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByText(EMPTY_TEXT)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('should keep the page on screen when reading the collections again fails', async () => {
    let isApiDown = false
    const view = renderInstagramPage({
      [collectionsRoute]: () => (isApiDown ? serverError : { body: { collections: [] } }),
    })
    await screen.findByText(EMPTY_TEXT)

    isApiDown = true
    await act(async () => {
      await view.queryClient.refetchQueries()
      await new Promise((resolve) => setTimeout(resolve))
    })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText(EMPTY_TEXT)).toBeInTheDocument()
  })

  it('should open the latest collection', async () => {
    const view = renderInstagramPage(collectedRoutes)

    await waitFor(() => expect(getShownCollectionId(view.container)).toBe('latest'))
    expect(screen.queryByText(EMPTY_TEXT)).not.toBeInTheDocument()
  })

  it('should put the step cards above the shortcuts when there is a collection', async () => {
    renderInstagramPage(collectedRoutes)

    const shortcuts = await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })
    await screen.findByRole('group', { name: '1 · Ler com a sua conta' })
    const panel = screen.getByRole('region', { name: 'Status da pesquisa e próximo passo' })

    expect(panel.compareDocumentPosition(shortcuts)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('should put the step cards above the empty sentence when there is no collection', async () => {
    renderInstagramPage({
      [collectionsRoute]: { body: { collections: [] } },
      [competitorsRoute]: { body: { approval: 'approved', competitors: [] } },
    })

    await screen.findByRole('group', { name: '1 · Ler com a sua conta' })
    const panel = screen.getByRole('region', { name: 'Status da pesquisa e próximo passo' })

    expect(panel.compareDocumentPosition(screen.getByText(EMPTY_TEXT))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('should open the collection named in the address', async () => {
    const view = renderInstagramPage(collectedRoutes, '?collection=older')

    await waitFor(() => expect(getShownCollectionId(view.container)).toBe('older'))
  })

  it('should change the address and the content when another collection is chosen', async () => {
    const view = renderInstagramPage(collectedRoutes, '?collection=older')
    const picker = await screen.findByRole('combobox', { name: 'Rodada' })

    await view.user.selectOptions(picker, 'latest')

    expect(screen.getByTestId('address-search')).toHaveTextContent('?collection=latest')
    expect(getShownCollectionId(view.container)).toBe('latest')
  })

  it('should fall back to the latest collection when the address names an unknown one', async () => {
    const view = renderInstagramPage(collectedRoutes, '?collection=other-project')

    await waitFor(() => expect(getShownCollectionId(view.container)).toBe('latest'))
  })

  it('should show the channel analysis on the initial research tab without reading the collections', async () => {
    const view = renderInstagramPage(analysisRoutes, '/pesquisa-inicial')

    expect(await screen.findByText(RATIONALE)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pesquisa inicial' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(view.requestsTo('GET', API_ROUTES.instagram.collections(PROJECT_ID))).toHaveLength(0)
  })

  it('should keep a single page title when the channel was not collected yet', async () => {
    const notCollected = { status: 404, body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } } }
    const view = renderInstagramPage({ ...analysisRoutes, [analysisRoute]: notCollected }, '/pesquisa-inicial')

    await waitFor(() => {
      expect(screen.getByText('Este canal ainda não foi coletado.')).toBeInTheDocument()
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    })
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(view.requestsTo('GET', API_ROUTES.channels.detail(PROJECT_ID, Channel.INSTAGRAM))).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Voltar ao projeto' })).toHaveAttribute('href', `/projects/${PROJECT_ID}`)
  })

  it('should send an unknown tab back to the research', async () => {
    renderInstagramPage({ [collectionsRoute]: { body: { collections: [] } } }, '/outra')

    expect(await screen.findByText(EMPTY_TEXT)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pesquisa avançada' })).toHaveAttribute('aria-current', 'page')
  })

  it('should keep the collection and the question when the address has no tab', async () => {
    Element.prototype.scrollIntoView = () => undefined

    renderInstagramPage(collectedRoutes, '?collection=older#pergunta-3.1')

    await waitFor(() =>
      expect(screen.getByTestId('current-path').textContent).toBe(
        `${PAGE_PATH}/pesquisa-avancada?collection=older#pergunta-3.1`,
      ),
    )
  })

  it('should send the old initial analysis address to the initial research, keeping the collection', async () => {
    renderInstagramPage(analysisRoutes, '/analise-inicial?collection=older')

    expect(await screen.findByText(RATIONALE)).toBeInTheDocument()
    expect(screen.getByTestId('current-path').textContent).toBe(`${PAGE_PATH}/pesquisa-inicial?collection=older`)
  })
})

const SHORTCUTS = [
  { shortcut: 'Resumo', section: 'Resumo' },
  { shortcut: 'Acervo', section: 'Acervo de posts por tema' },
  { shortcut: 'Mercado', section: 'Mercado' },
  { shortcut: 'Clientes', section: 'Clientes' },
  { shortcut: 'Concorrentes', section: 'Concorrentes' },
  { shortcut: 'Canal', section: 'Canal' },
  { shortcut: 'Conteúdo', section: 'Conteúdo' },
  { shortcut: 'Criadores', section: 'Criadores' },
  { shortcut: 'Oportunidades', section: 'Oportunidades' },
]

async function findShortcuts() {
  return within(await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' }))
}

function scrollPage() {
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
}

describe('InstagramPage research shortcuts', () => {
  const scrolledElements: Element[] = []

  beforeEach(() => {
    scrolledElements.length = 0
    Element.prototype.scrollIntoView = function scrollIntoView() {
      scrolledElements.push(this)
    }
    vi.stubGlobal('scrollY', 1)
  })

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
    Reflect.deleteProperty(document.documentElement, 'scrollHeight')
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('should list only the sections that exist on the page, apart from the tabs', async () => {
    renderInstagramPage(collectedRoutes)

    const shortcuts = await findShortcuts()
    expect(shortcuts.getAllByRole('button').map((button) => button.textContent)).toEqual(
      SHORTCUTS.map(({ shortcut }) => shortcut),
    )
    expect(shortcuts.queryByRole('link')).not.toBeInTheDocument()
  })

  it('should take each shortcut to its section and keep the collection in the address', async () => {
    const view = renderInstagramPage(collectedRoutes, '?collection=older')
    const shortcuts = await findShortcuts()
    await screen.findByRole('region', { name: 'Acervo de posts por tema' })

    for (const { shortcut, section } of SHORTCUTS) {
      await view.user.click(shortcuts.getByRole('button', { name: shortcut }))

      const target = document.activeElement as HTMLElement
      expect(within(target).getByRole('heading', { level: 2, name: section })).toBeInTheDocument()
      expect(scrolledElements.at(-1)).toBe(target)
      expect(screen.getByTestId('address-search')).toHaveTextContent('?collection=older')
      expect(getShownCollectionId(view.container)).toBe('older')
    }
  })

  it.each(['{Enter}', ' '])('should take to the section with the keyboard using "%s"', async (key) => {
    const view = renderInstagramPage(collectedRoutes, '?collection=older')
    const shortcuts = await findShortcuts()

    shortcuts.getByRole('button', { name: 'Conteúdo' }).focus()
    await view.user.keyboard(key)

    expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Conteúdo' }))
    expect(scrolledElements).toEqual([document.activeElement])
    expect(screen.getByTestId('address-search')).toHaveTextContent('?collection=older')
  })

  it('should mark the section being read while the page scrolls', async () => {
    renderInstagramPage(collectedRoutes)
    const shortcuts = await findShortcuts()
    await screen.findByRole('region', { name: 'Acervo de posts por tema' })
    const passedIds = ['acervo', 'mercado']
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 10_000 })
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return { top: passedIds.includes(this.id) ? 0 : 500, height: 400 } as DOMRect
    })

    scrollPage()

    expect(shortcuts.getByRole('button', { name: 'Mercado' })).toHaveAttribute('aria-current', 'true')
    expect(shortcuts.getByRole('button', { name: 'Acervo' })).not.toHaveAttribute('aria-current')
  })

  it('should keep the clicked section marked while its own scroll reaches the end of the page', async () => {
    const view = renderInstagramPage(collectedRoutes)
    const shortcuts = await findShortcuts()

    await view.user.click(shortcuts.getByRole('button', { name: 'Criadores' }))
    scrollPage()

    expect(shortcuts.getByRole('button', { name: 'Criadores' })).toHaveAttribute('aria-current', 'true')
    expect(shortcuts.getByRole('button', { name: 'Oportunidades' })).not.toHaveAttribute('aria-current')
  })

  it.each([
    { input: 'wheel', perform: () => fireEvent.wheel(window) },
    { input: 'touch', perform: () => fireEvent.touchMove(window) },
    { input: 'keyboard', perform: () => fireEvent.keyDown(document.body, { key: 'PageUp' }) },
    { input: 'scrollbar', perform: () => fireEvent.pointerDown(document.documentElement) },
  ])('should follow the page again once the person scrolls with the $input', async (scrolling) => {
    const view = renderInstagramPage(collectedRoutes)
    const shortcuts = await findShortcuts()
    await view.user.click(shortcuts.getByRole('button', { name: 'Criadores' }))

    scrolling.perform()

    expect(shortcuts.getByRole('button', { name: 'Criadores' })).toHaveAttribute('aria-current', 'true')

    scrollPage()

    expect(shortcuts.getByRole('button', { name: 'Oportunidades' })).toHaveAttribute('aria-current', 'true')
  })

  it('should keep the clicked section marked when the person clicks or types without scrolling', async () => {
    const view = renderInstagramPage(collectedRoutes)
    const shortcuts = await findShortcuts()
    await view.user.click(shortcuts.getByRole('button', { name: 'Criadores' }))

    await view.user.click(screen.getByRole('heading', { level: 2, name: 'Criadores' }))
    await view.user.keyboard('a')
    scrollPage()

    expect(shortcuts.getByRole('button', { name: 'Criadores' })).toHaveAttribute('aria-current', 'true')
  })
})

const answersRoute = `GET ${API_ROUTES.instagram.answers(PROJECT_ID, 'latest')}`
const summaryRoute = `GET ${API_ROUTES.instagram.summary(PROJECT_ID, 'latest')}`

function listSectionNames(container: HTMLElement) {
  return [...container.querySelectorAll('[data-collection] > section, [data-collection] > div > section')].map(
    (section) => section.getAttribute('aria-label'),
  )
}

describe('InstagramPage findings and summary', () => {
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('should put the findings above the summary, the library and the chapters', async () => {
    const view = renderInstagramPage({
      ...collectedRoutes,
      [summaryRoute]: { body: buildInstagramSummaryResponse() },
    })

    const findings = within(await screen.findByRole('region', { name: /post.* real mostra|posts reais mostram/ }))
    expect(findings.getByText('O humor de escritório aparece')).toBeInTheDocument()
    expect(findings.getByRole('link', { name: '@conta ↗' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/p/post1/',
    )
    const names = listSectionNames(view.container)
    expect(names[0]).toMatch(/mostra/)
    expect(names.slice(1, 4)).toEqual(['Resumo', 'Acervo de posts por tema', 'Mercado'])
    const shortcuts = await findShortcuts()
    expect(shortcuts.getAllByRole('button').map((button) => button.textContent).slice(0, 3)).toEqual([
      'Achados',
      'Resumo',
      'Acervo',
    ])
    expect(screen.getByText('O que a pesquisa mostrou')).toBeInTheDocument()
  })

  it('should start on the summary while no finding was recorded', async () => {
    const view = renderInstagramPage(collectedRoutes)

    expect(await screen.findByText('As 9 respostas centrais')).toBeInTheDocument()
    expect(listSectionNames(view.container).slice(0, 2)).toEqual(['Resumo', 'Acervo de posts por tema'])
    const shortcuts = await findShortcuts()
    expect(shortcuts.queryByRole('button', { name: 'Achados' })).not.toBeInTheDocument()
  })

  it('should show each central answer with its market, certainty, sample and chapter', async () => {
    renderInstagramPage({ ...collectedRoutes, [answersRoute]: { body: buildInstagramAnswers() } })

    const summary = within(await screen.findByRole('region', { name: 'Resumo' }))
    const [first, second] = await summary.findAllByRole('listitem')
    expect(first).toHaveTextContent('Quem vende já usa aplicativo de ata.')
    expect(first).toHaveTextContent('Brasil e exterior · certeza média · amostra: 1 post e 1 página')
    expect(second).toHaveTextContent('ainda sem resposta no app')
  })

  it('should lead a central question without answer to its chapter', async () => {
    const scrolled: string[] = []
    const answer = buildInstagramAnswer({
      state: InstagramAnswerState.UNANSWERED,
      shortAnswer: null,
      certainty: null,
      answers: [],
      unanswered: [{ item: 'Mercado', reason: 'nenhuma página compara', step: 2 }],
    })
    const view = renderInstagramPage({ ...collectedRoutes, [answersRoute]: { body: { answers: [answer] } } })
    const summary = within(await screen.findByRole('region', { name: 'Resumo' }))
    const [first] = await summary.findAllByRole('listitem')
    Element.prototype.scrollIntoView = function scrollIntoView() {
      scrolled.push(this.id)
    }

    await view.user.click(within(first).getByRole('button', { name: 'Mercado' }))

    expect(first).toHaveTextContent('sem resposta: nenhuma página compara')
    expect(scrolled).toEqual(['mercado'])
  })

  it('should warn that the summary did not load and recover on retry', async () => {
    let attempts = 0
    const view = renderInstagramPage({
      ...collectedRoutes,
      [answersRoute]: () => (++attempts === 1 ? serverError : { body: { answers: [] } }),
    })

    const summary = within(await screen.findByRole('region', { name: 'Resumo' }))
    const alert = await summary.findByRole('alert')
    await view.user.click(within(alert).getByRole('button', { name: 'Tentar de novo' }))

    expect(await summary.findByText('As 9 respostas centrais')).toBeInTheDocument()
  })
})

describe('collected material on the Instagram page', () => {
  const countsPath = API_ROUTES.researchMaterials.counts(PROJECT_ID, 'instagram')
  const withMaterial = { [`GET ${countsPath}`]: { body: { counts: [{ kind: 'post', count: 2 }] } } }

  it('closes the advanced research tab with the collected material, after the research', async () => {
    renderInstagramPage({ ...collectedRoutes, ...withMaterial })

    const cards = await screen.findByRole('group', { name: '1 · Ler com a sua conta' })
    const section = await screen.findByRole('region', { name: 'Material coletado' })

    expect(cards.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('stays out of the initial research tab', async () => {
    const view = renderInstagramPage({ ...analysisRoutes, ...withMaterial }, '/pesquisa-inicial')

    await screen.findByText(RATIONALE)
    await letQueriesRender()

    expect(screen.queryByRole('region', { name: 'Material coletado' })).not.toBeInTheDocument()
    expect(view.requestsTo('GET', countsPath)).toHaveLength(0)
  })

  it('shows neither section nor warning for a project without material', async () => {
    const view = renderInstagramPage({
      [collectionsRoute]: { body: { collections: [] } },
      [competitorsRoute]: { body: { approval: 'approved', competitors: [] } },
    })

    await screen.findByText(EMPTY_TEXT)
    await waitFor(() => expect(view.requestsTo('GET', countsPath)).toHaveLength(1))
    await letQueriesRender()

    expect(screen.queryByRole('region', { name: 'Material coletado' })).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
