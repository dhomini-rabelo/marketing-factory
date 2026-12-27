import { act, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Channel } from '@/api/models/channel-analysis'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { InstagramPage } from '@/pages/instagram/page'
import {
  buildInstagramCollectedLinks,
  buildInstagramCollectionProgress,
  buildInstagramCollectionSummary,
  buildInstagramLibrary,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const PAGE_PATH = `/projects/${PROJECT_ID}/channels/instagram`
const RATIONALE = 'Os concorrentes publicam pouco.'
const EMPTY_TEXT = /Ainda não há coleta avançada do Instagram\./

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

function renderInstagramPage(routes: MockRoutes, path = '') {
  const api = mockApi(routes)
  const view = renderWithProviders(
    <Routes>
      <Route path="/projects/:projectId/channels/instagram/:tab?" element={<InstagramPage />} />
    </Routes>,
    { initialEntry: `${PAGE_PATH}${path}` },
  )
  return { ...view, ...api }
}

function getShownCollectionId(container: HTMLElement) {
  return container.querySelector('[data-collection]')?.getAttribute('data-collection')
}

describe('InstagramPage', () => {
  it('should open on the research tab with the two tabs under a single title', async () => {
    renderInstagramPage({ [collectionsRoute]: { body: { collections: [] } } })

    expect(await screen.findByText(EMPTY_TEXT)).toBeInTheDocument()
    const tabs = within(screen.getByRole('navigation', { name: 'Abas do Instagram' }))
    expect(tabs.getByRole('link', { name: 'Pesquisa' })).toHaveAttribute('aria-current', 'page')
    expect(tabs.getByRole('link', { name: 'Análise inicial' })).not.toHaveAttribute('aria-current')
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

  it('should title the collection steps and say where to paste each prompt', async () => {
    renderInstagramPage(collectedRoutes)

    const steps = within(await screen.findByRole('region', { name: 'Etapas da coleta' }))
    expect(steps.getByRole('heading', { level: 2, name: 'Etapas da coleta' })).toBeInTheDocument()
    expect(
      steps.getByText('copie o prompt 1 e cole no Grok; depois copie o 2 e cole no Claude Code'),
    ).toBeInTheDocument()
    expect(await steps.findByRole('group', { name: 'Etapas da coleta' })).toBeInTheDocument()
  })

  it('should open the collection named in the address', async () => {
    const view = renderInstagramPage(collectedRoutes, '?collection=older')

    await waitFor(() => expect(getShownCollectionId(view.container)).toBe('older'))
  })

  it('should fall back to the latest collection when the address names an unknown one', async () => {
    const view = renderInstagramPage(collectedRoutes, '?collection=other-project')

    await waitFor(() => expect(getShownCollectionId(view.container)).toBe('latest'))
  })

  it('should show the channel analysis on the initial analysis tab without reading the collections', async () => {
    const view = renderInstagramPage(analysisRoutes, '/analise-inicial')

    expect(await screen.findByText(RATIONALE)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Análise inicial' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(view.requestsTo('GET', API_ROUTES.instagram.collections(PROJECT_ID))).toHaveLength(0)
  })

  it('should keep a single page title when the channel was not collected yet', async () => {
    const notCollected = { status: 404, body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } } }
    const view = renderInstagramPage({ ...analysisRoutes, [analysisRoute]: notCollected }, '/analise-inicial')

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
    expect(screen.getByRole('link', { name: 'Pesquisa' })).toHaveAttribute('aria-current', 'page')
  })
})
