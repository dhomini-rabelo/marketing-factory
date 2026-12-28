import { act, screen, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { Competitor } from '@/api/models/competitor'
import { CompetitorRole } from '@/api/models/competitor'
import {
  InstagramAnswerState,
  type InstagramAnswer,
  InstagramCollectionStatus,
  type InstagramCreator,
  InstagramLanguage,
  type InstagramLibrary,
  InstagramTopic,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { CollectionMeasures } from '@/pages/instagram/components/collection-header/collection-measures'
import { CollectionPicker } from '@/pages/instagram/components/collection-header/collection-picker'
import {
  buildInstagramAnswer,
  buildInstagramCollectedLinks,
  buildInstagramCollectionProgress,
  buildInstagramCollectionSummary,
  buildInstagramCreator,
  buildInstagramCreators,
  buildInstagramExternalPage,
  buildInstagramExternalPages,
  buildInstagramLibrary,
  buildInstagramPost,
  buildInstagramProfile,
  buildInstagramTopicSummary,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const PAGE_PATH = `/projects/${PROJECT_ID}/channels/instagram`
const NO_CONFIRMED_ENTRY = 'concorrentes: nenhuma conta foi confirmada nesta coleta'

const collectionsRoute = `GET ${API_ROUTES.instagram.collections(PROJECT_ID)}`
const competitorsRoute = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`

const latestCollection = buildInstagramCollectionSummary({ id: 'latest', startedAt: '2026-12-20', isLatest: true })
const olderCollection = buildInstagramCollectionSummary({
  id: 'older',
  startedAt: '2026-11-02',
  status: InstagramCollectionStatus.COMPLETE,
  isLatest: false,
})

function buildCompetitor(overrides: Partial<Competitor> = {}): Competitor {
  return {
    id: 'competitor1',
    name: 'Concorrente',
    role: CompetitorRole.MAIN,
    marketFocus: '',
    services: '',
    features: '',
    audience: '',
    rationale: '',
    url: null,
    incorrect: false,
    qualifiedAt: '2026-11-01T12:00:00.000Z',
    ...overrides,
  }
}

type CollectionRoutesInput = {
  answers?: InstagramAnswer[]
  collectionId: string
  library?: InstagramLibrary
  creators?: InstagramCreator[]
  externalPages?: number
  discardedPosts?: number
  competitorAccounts?: Record<string, string>
}

function buildCollectionRoutes({
  collectionId,
  library = buildInstagramLibrary(),
  creators = [],
  externalPages = 0,
  discardedPosts = 0,
  competitorAccounts = {},
  answers = [],
}: CollectionRoutesInput): MockRoutes {
  const profiles = Object.entries(competitorAccounts).map(([handle, competitorId]) =>
    buildInstagramProfile({ handle, competitorId }),
  )
  const progress = buildInstagramCollectionProgress({
    id: collectionId,
    posts: { total: 0, discarded: discardedPosts, partial: 0, awaitingRead: 0 },
    pages: {
      grok: { used: 0, limit: 120 },
      claudeInstagram: { used: 0, limit: 500 },
      external: { used: 0, limit: 100 },
    },
  })

  return {
    [`GET ${API_ROUTES.instagram.collection(PROJECT_ID, collectionId)}`]: { body: progress },
    [`GET ${API_ROUTES.instagram.library(PROJECT_ID, collectionId)}`]: { body: library },
    [`GET ${API_ROUTES.instagram.links(PROJECT_ID, collectionId)}`]: {
      body: buildInstagramCollectedLinks({ profiles }),
    },
    [`GET ${API_ROUTES.instagram.answers(PROJECT_ID, collectionId)}`]: { body: { answers } },
    [`GET ${API_ROUTES.instagram.creators(PROJECT_ID, collectionId)}`]: {
      body: buildInstagramCreators({ collectionId, creators }),
    },
    [`GET ${API_ROUTES.instagram.externalPages(PROJECT_ID, collectionId)}`]: {
      body: buildInstagramExternalPages({
        collectionId,
        pages: Array.from({ length: externalPages }, (_, index) =>
          buildInstagramExternalPage({ url: `https://example.com/${index}` }),
        ),
      }),
    },
  }
}

function buildCompetitorsRoutes(competitors: Competitor[]): MockRoutes {
  return { [competitorsRoute]: { body: { approval: 'approved', competitors } } }
}

function buildSingleCollectionRoutes(
  input: Omit<CollectionRoutesInput, 'collectionId'>,
  competitors: Competitor[] = [],
): MockRoutes {
  return {
    [collectionsRoute]: { body: { collections: [latestCollection] } },
    ...buildCompetitorsRoutes(competitors),
    ...buildCollectionRoutes({ collectionId: 'latest', ...input }),
  }
}

function renderHeader(routes: MockRoutes) {
  mockApi(routes)
  return renderWithProviders(
    <Routes>
      <Route
        path="/projects/:projectId/channels/instagram"
        element={
          <>
            <CollectionPicker />
            <CollectionMeasures />
          </>
        }
      />
    </Routes>,
    { initialEntry: PAGE_PATH },
  )
}

function getChosenCollection() {
  return within(screen.getByRole('combobox', { name: 'Rodada' })).getByRole('option', { selected: true })
}

async function findMeasures() {
  const list = await screen.findByRole('list', { name: 'Medidas da coleta' })
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

describe('CollectionPicker and CollectionMeasures', () => {
  it('should show the date, the status and what was measured in the only collection', async () => {
    const library = buildInstagramLibrary({
      totalPosts: 2,
      topics: [
        buildInstagramTopicSummary({ topic: InstagramTopic.AI_MEETING_NOTES, posts: 2, discarded: 3 }),
        buildInstagramTopicSummary({ topic: InstagramTopic.SALES, posts: 0, discarded: 0 }),
      ],
      posts: [
        buildInstagramPost({ code: 'a', account: 'ana' }),
        buildInstagramPost({ code: 'b', account: 'bob', language: InstagramLanguage.ENGLISH }),
      ],
    })
    const creators = [
      buildInstagramCreator({ handle: 'ana' }),
      buildInstagramCreator({ handle: 'bob', language: InstagramLanguage.ENGLISH }),
    ]
    renderHeader(
      buildSingleCollectionRoutes({ library, creators, externalPages: 1, discardedPosts: 3 }),
    )

    expect(await findMeasures()).toEqual([
      NO_CONFIRMED_ENTRY,
      '2 posts no acervo',
      '2 vídeos vistos',
      '1 de 2 temas com post',
      '1 em português',
      '1 em inglês',
      '3 fora do acervo',
      'criadores por idioma: 1 em português, 1 em inglês',
      '1 página fora do Instagram',
      '0 de 27 perguntas com resposta',
      'lido em 20/12/2026',
    ])
    expect(getChosenCollection()).toHaveTextContent('Coleta de 20/12/2026 · a última · parcial')
  })

  it.each([
    { answered: 24, unanswered: 3 },
    { answered: 27, unanswered: 0 },
  ])('should count $answered questions with an answer', async ({ answered, unanswered }) => {
    const answers = [
      ...Array.from({ length: answered }, (_, index) => buildInstagramAnswer({ questionId: `a${index}` })),
      ...Array.from({ length: unanswered }, (_, index) =>
        buildInstagramAnswer({ questionId: `u${index}`, state: InstagramAnswerState.UNANSWERED }),
      ),
    ]
    renderHeader(buildSingleCollectionRoutes({ answers }))

    expect(await findMeasures()).toContain(`${answered} de 27 perguntas com resposta`)
  })

  it('should open on the latest collection and switch to another one', async () => {
    const view = renderHeader({
      [collectionsRoute]: { body: { collections: [olderCollection, latestCollection] } },
      ...buildCompetitorsRoutes([]),
      ...buildCollectionRoutes({ collectionId: 'latest', externalPages: 7 }),
      ...buildCollectionRoutes({ collectionId: 'older', externalPages: 4 }),
    })

    expect(await findMeasures()).toContain('7 páginas fora do Instagram')

    await view.user.selectOptions(screen.getByRole('combobox', { name: 'Rodada' }), 'older')

    expect(await screen.findByText('4 páginas fora do Instagram')).toBeInTheDocument()
    expect(getChosenCollection()).toHaveTextContent('Coleta de 02/11/2026 · completa')
    expect(getChosenCollection()).not.toHaveTextContent('a última')
  })

  it('should ask for a collection instead of marking one while none is chosen', async () => {
    renderHeader({
      [collectionsRoute]: { body: { collections: [olderCollection] } },
      ...buildCompetitorsRoutes([]),
    })

    await screen.findByRole('option', { name: 'Coleta de 02/11/2026 · completa' })

    expect(getChosenCollection()).toHaveTextContent('Escolha a rodada')
  })

  it('should count once a discarded post that belongs to two topics', async () => {
    const library = buildInstagramLibrary({
      topics: [
        buildInstagramTopicSummary({ topic: InstagramTopic.SALES, posts: 0, discarded: 1 }),
        buildInstagramTopicSummary({ topic: InstagramTopic.LEADERSHIP, posts: 0, discarded: 1 }),
      ],
    })
    renderHeader(buildSingleCollectionRoutes({ library, discardedPosts: 1 }))

    expect(await findMeasures()).toContain('1 fora do acervo')
  })

  it('should count the creators and the pages recorded in the app, whatever the posts and the steps say', async () => {
    const creators = [
      buildInstagramCreator({ handle: 'ana', accountType: null }),
      buildInstagramCreator({ handle: 'bia', accountType: null }),
      buildInstagramCreator({ handle: 'bob', language: InstagramLanguage.ENGLISH }),
      buildInstagramCreator({ handle: 'kim', language: InstagramLanguage.OTHER }),
    ]
    renderHeader(buildSingleCollectionRoutes({ creators, externalPages: 3 }))

    const measures = await findMeasures()

    expect(measures).toContain('criadores por idioma: 2 em português, 1 em inglês, 1 em outro idioma')
    expect(measures).toContain('3 páginas fora do Instagram')
  })

  it.each([
    { records: 'creators', route: API_ROUTES.instagram.creators(PROJECT_ID, 'latest') },
    { records: 'external pages', route: API_ROUTES.instagram.externalPages(PROJECT_ID, 'latest') },
  ])('should not show a count while the $records load or after they fail', async ({ route }) => {
    let fail = () => {}
    renderHeader({
      ...buildSingleCollectionRoutes({}),
      [`GET ${route}`]: () =>
        new Promise((resolve) => {
          fail = () =>
            resolve({ status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } })
        }),
    })
    await screen.findByRole('combobox', { name: 'Rodada' })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando as medidas da coleta...')
    expect(screen.queryByRole('list', { name: 'Medidas da coleta' })).not.toBeInTheDocument()

    await act(async () => fail())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar as medidas da coleta.',
    )
    expect(screen.queryByRole('list', { name: 'Medidas da coleta' })).not.toBeInTheDocument()
  })

  it('should say that no creator was recorded instead of counting zero', async () => {
    renderHeader(buildSingleCollectionRoutes({}))

    expect(await findMeasures()).toContain(
      'criadores por idioma: não medido: nenhum criador gravado nesta coleta',
    )
  })

  it('should not count competitors while no account was confirmed as one of them', async () => {
    renderHeader(buildSingleCollectionRoutes({}, [buildCompetitor()]))

    expect(await findMeasures()).toContain(NO_CONFIRMED_ENTRY)
  })

  it('should count only the competitors whose posts have views', async () => {
    const unmeasuredViews = { value: null, readAt: null, reason: 'página não mostrou' }
    const library = buildInstagramLibrary({
      posts: [
        buildInstagramPost({ code: 'a', account: 'measured' }),
        buildInstagramPost({ code: 'b', account: 'unmeasured', publicPageViews: unmeasuredViews }),
      ],
    })
    const competitors = [
      buildCompetitor({ id: 'competitor1' }),
      buildCompetitor({ id: 'competitor2' }),
      buildCompetitor({ id: 'competitor3' }),
      buildCompetitor({ id: 'competitor4', incorrect: true }),
    ]
    const competitorAccounts = { measured: 'competitor1', unmeasured: 'competitor2' }
    renderHeader(buildSingleCollectionRoutes({ library, competitorAccounts }, competitors))

    expect(await findMeasures()).toContain('1 de 3 concorrentes com posts medidos')
  })

  it('should keep the measures on screen when reading them again fails', async () => {
    let isApiDown = false
    const view = renderHeader({
      ...buildSingleCollectionRoutes({ externalPages: 2 }),
      [competitorsRoute]: () =>
        isApiDown
          ? { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
          : { body: { approval: 'approved', competitors: [] } },
    })
    await findMeasures()

    isApiDown = true
    await act(async () => {
      await view.queryClient.refetchQueries()
      await new Promise((resolve) => setTimeout(resolve))
    })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(await findMeasures()).toContain('2 páginas fora do Instagram')
  })

  it('should warn that the measures did not load and recover on retry', async () => {
    let attempts = 0
    const view = renderHeader({
      ...buildSingleCollectionRoutes({ externalPages: 2 }),
      [competitorsRoute]: () =>
        ++attempts === 1
          ? { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
          : { body: { approval: 'approved', competitors: [] } },
    })

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Não foi possível carregar as medidas da coleta.')

    await view.user.click(within(alert).getByRole('button', { name: 'Tentar de novo' }))

    expect(await findMeasures()).toContain('2 páginas fora do Instagram')
  })
})
