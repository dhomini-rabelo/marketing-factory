import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  InstagramLanguage,
  type InstagramLibrary,
  type InstagramLibraryPost,
  InstagramTimesNormalReason,
  InstagramTopic,
  type InstagramTopicSummary,
  InstagramTypicalViewsReason,
  type InstagramUnconfirmedPost,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { PostSelectionProvider } from '@/pages/instagram/components/post-library/post-selection-provider'
import {
  buildInstagramLibrary,
  buildInstagramPost,
  buildInstagramTopicSummary,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const COLLECTION_ID = 'c1'
const libraryRoute = `GET ${API_ROUTES.instagram.library(PROJECT_ID, COLLECTION_ID)}`

const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
const neverReplies = () => new Promise<never>(() => undefined)

const themesWithPosts = [
  InstagramTopic.AI_MEETING_NOTES,
  InstagramTopic.MINUTES_AND_SUMMARY,
  InstagramTopic.CORPORATE_HUMOR,
  InstagramTopic.AI_TOOLS,
]

const topicOrder = [
  InstagramTopic.TRANSCRIPTION,
  ...themesWithPosts,
  ...Object.values(InstagramTopic).filter(
    (topic) => topic !== InstagramTopic.TRANSCRIPTION && !themesWithPosts.includes(topic),
  ),
]

function renderPostLibrary(routes: MockRoutes) {
  const api = mockApi(routes)
  const page = (
    <PostSelectionProvider collectionId={COLLECTION_ID}>
      <PostLibrary collectionId={COLLECTION_ID} />
    </PostSelectionProvider>
  )
  const view = renderWithProviders(page, {
    initialEntry: `/projects/${PROJECT_ID}`,
    routePath: '/projects/:projectId',
  })
  return { ...view, ...api }
}

function buildLibrary(
  posts: InstagramLibraryPost[],
  summaries: Partial<InstagramTopicSummary>[] = [],
): InstagramLibrary {
  const topics = Object.values(InstagramTopic).map((topic) => {
    const count = posts.filter((post) => post.topics.includes(topic)).length

    return buildInstagramTopicSummary({
      topic,
      posts: count,
      accounts: count > 0 ? 1 : 0,
      byLanguage: { pt: count, en: 0 },
      checkedByLanguage: { pt: count, en: 0 },
      ...summaries.find((summary) => summary.topic === topic),
    })
  })

  return buildInstagramLibrary({ posts, topics, topicOrder })
}

function renderCollected(
  posts: InstagramLibraryPost[],
  summaries: Partial<InstagramTopicSummary>[] = [],
) {
  return renderPostLibrary({ [libraryRoute]: { body: buildLibrary(posts, summaries) } })
}

function buildViews(value: number | null) {
  return { value, readAt: '2026-12-20T12:00:00.000Z', reason: null }
}

function buildThemePosts(topic: InstagramTopic, count: number): InstagramLibraryPost[] {
  return Array.from({ length: count }, (_, index) =>
    buildInstagramPost({
      code: `${topic}-${index + 1}`,
      topics: [topic],
      publicPageViews: buildViews(1000 - index),
    }),
  )
}

const rankedPosts = themesWithPosts.flatMap((topic) => buildThemePosts(topic, 6))

function findPart(title: string) {
  const heading = screen.getByRole('heading', { level: 3, name: title })
  return heading.closest('header')!.parentElement!
}

function findThemeToggle(label: string) {
  return screen.getByRole('button', { name: new RegExp(`${label}\\s*\\d`) })
}

function findTheme(label: string) {
  return findThemeToggle(label).closest('li')!
}

function findThemeWithoutPosts(label: string) {
  return screen.getByText(label, { selector: 'li > span' }).closest('li')!
}

async function findLoadedLibrary() {
  await screen.findByRole('heading', { level: 3, name: 'Maiores resultados' })
}

describe('PostLibrary', () => {
  it('should show that the library is loading', () => {
    renderPostLibrary({ [libraryRoute]: neverReplies })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando o acervo...')
  })

  it('should show the error alone and read again on retry', async () => {
    const { user, requestsTo } = renderPostLibrary({ [libraryRoute]: serverError })
    const alert = await screen.findByRole('alert', {}, { timeout: 5000 })
    expect(alert).toHaveTextContent('Não foi possível carregar o acervo de posts.')
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    const [, path] = libraryRoute.split(' ')
    const requestsBefore = requestsTo('GET', path!).length

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    await screen.findByRole('alert', {}, { timeout: 5000 })
    expect(requestsTo('GET', path!).length).toBeGreaterThan(requestsBefore)
  })

  it('should keep the library on screen when reading it again fails', async () => {
    let isApiDown = false
    const { queryClient } = renderPostLibrary({
      [libraryRoute]: () =>
        isApiDown ? serverError : { body: buildLibrary(buildThemePosts(InstagramTopic.AI_TOOLS, 1)) },
    })
    await screen.findAllByRole('button', { name: 'abrir o post' })

    isApiDown = true
    await act(async () => {
      await queryClient.refetchQueries()
      await new Promise((resolve) => setTimeout(resolve))
    })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'abrir o post' }).length).toBeGreaterThan(0)
  })

  it('should show an empty state for a collection without posts', async () => {
    renderCollected([])

    expect(
      await screen.findByText('Esta coleta ainda não tem post no acervo.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument()
  })

  it('should show the ten biggest results and three open themes of five posts', async () => {
    renderCollected(rankedPosts)
    await findLoadedLibrary()

    expect(within(findPart('Maiores resultados')).getAllByRole('listitem')).toHaveLength(10)
    for (const label of ['anotar reunião com IA', 'ata e resumo', 'humor corporativo']) {
      expect(findThemeToggle(label)).toHaveAttribute('aria-expanded', 'true')
      expect(within(findTheme(label)).getAllByRole('link')).toHaveLength(5)
    }
    expect(findThemeToggle('ferramentas de IA')).toHaveAttribute('aria-expanded', 'false')
    expect(within(findTheme('ferramentas de IA')).queryByRole('link')).not.toBeInTheDocument()
  })

  it('should summarize a closed theme in one line and open it on demand', async () => {
    const { user } = renderCollected(rankedPosts, [
      { topic: InstagramTopic.AI_TOOLS, accounts: 4, typicalViews: 997 },
    ])
    await findLoadedLibrary()

    expect(findThemeToggle('ferramentas de IA')).toHaveTextContent(
      '6 posts · 4 contas · 6 em português · 0 em inglês · resultado típico: 997 visualizações (6 de 6 medidos)',
    )

    await user.click(findThemeToggle('ferramentas de IA'))

    const theme = within(findTheme('ferramentas de IA'))
    expect(theme.getAllByRole('link')).toHaveLength(5)
    expect(theme.getByText('Links conferidos neste tema: 6 em português · 0 em inglês')).toBeInTheDocument()
    await user.click(theme.getByRole('button', { name: 'Ver todos os 6 posts' }))
    expect(theme.getAllByRole('link')).toHaveLength(6)
  })

  it('should open a closed theme with all its posts from the reveal button', async () => {
    const { user } = renderCollected(rankedPosts)
    await findLoadedLibrary()

    await user.click(within(findTheme('ferramentas de IA')).getByRole('button', { name: 'Ver todos' }))

    expect(within(findTheme('ferramentas de IA')).getAllByRole('link')).toHaveLength(6)
  })

  it('should show the data of a post on its line', async () => {
    const post = buildInstagramPost({
      code: 'abc',
      account: 'reunioes',
      topics: [InstagramTopic.AI_MEETING_NOTES],
      claudeReading: {
        openingType: null,
        opening: null,
        structure: null,
        whyItWorked: 'Hipótese: começa pela dor.',
        comparedWith: null,
        tone: null,
        usesHumor: null,
        videoKind: null,
        productMoment: null,
        whoAppears: null,
        speechOrText: null,
        endingType: null,
        narrowSubjects: null,
      },
    })
    renderCollected([post])
    await findLoadedLibrary()

    const line = within(findPart('Maiores resultados')).getByRole('listitem')

    for (const text of [
      '“Pare de anotar reunião.”',
      '@reunioes',
      '1.000 seguidores',
      '01/12/2026',
      'não assistido',
      'Começa pela dor.',
    ]) {
      expect(line).toHaveTextContent(text)
    }
    for (const [label, value] of [
      ['visualizações, página pública', '2.000'],
      ['por seguidor', '2'],
      ['o normal, aba com login', '3 vezes'],
    ]) {
      expect(within(line).getByText(label!).previousElementSibling?.textContent).toBe(value)
    }
    expect(within(line).getByRole('link')).toHaveAttribute('href', post.link)
  })

  it('should not compare a post whose two view counts diverge', async () => {
    renderCollected([
      buildInstagramPost({
        timesNormal: null,
        timesNormalReason: InstagramTimesNormalReason.VIEWS_DIVERGE,
        videoTabViews: {
          value: 6962,
          readAt: '2026-12-20T12:00:00.000Z',
          reason: null,
          handle: 'conta',
        },
      }),
    ])
    await findLoadedLibrary()

    const line = within(findPart('Maiores resultados')).getByRole('listitem')

    expect(line).toHaveTextContent('não comparado: os dois números não batem')
    expect(line).toHaveTextContent('na aba com login: 6.962 visualizações')
  })

  it('should flag a post that is no longer available', async () => {
    renderCollected([buildInstagramPost({ unavailableSince: '2026-12-22T12:00:00.000Z' })])
    await findLoadedLibrary()

    expect(
      within(findPart('Maiores resultados')).getByText(
        'post não disponível no Instagram, visto em 22/12/2026',
      ),
    ).toBeInTheDocument()
  })

  it.each([
    {
      reason: InstagramTypicalViewsReason.FEWER_THAN_FIVE_POSTS,
      measured: 1,
      text: 'sem resultado típico: menos de 5 posts no tema',
    },
    {
      reason: InstagramTypicalViewsReason.FEWER_THAN_FIVE_MEASURED_POSTS,
      measured: 1,
      text: 'sem resultado típico: só 1 de 2 com visualizações medidas',
    },
  ])('should explain why a theme has no typical result: $reason', async ({ reason, text }) => {
    const posts = [
      buildInstagramPost({ code: 'measured' }),
      buildInstagramPost({ code: 'unmeasured', publicPageViews: buildViews(null) }),
    ]
    renderCollected(posts, [
      { topic: InstagramTopic.AI_MEETING_NOTES, typicalViewsReason: reason },
    ])
    await findLoadedLibrary()

    expect(findThemeToggle('anotar reunião com IA')).toHaveTextContent(text)
  })

  it('should say which language is missing in a theme and how many links were checked', async () => {
    renderCollected(
      [buildInstagramPost()],
      [
        {
          topic: InstagramTopic.AI_MEETING_NOTES,
          checkedByLanguage: { pt: 1, en: 3 },
          discardedAfterWatching: 2,
          discarded: 2,
        },
      ],
    )
    await findLoadedLibrary()

    const theme = findTheme('anotar reunião com IA')

    expect(theme).toHaveTextContent(
      'Nenhum post em inglês neste tema · quantos links em inglês foram conferidos: 3',
    )
    expect(theme).toHaveTextContent('Fora do acervo neste tema: visto e fora do tema (2)')
  })

  it('should tell a theme never collected from one that kept no post', async () => {
    renderCollected(
      [buildInstagramPost()],
      [
        {
          topic: InstagramTopic.TRANSCRIPTION,
          checkedByLanguage: { pt: 4, en: 1 },
          discarded: 5,
          discardedAfterWatching: 2,
        },
      ],
    )
    await findLoadedLibrary()

    const searched = findThemeWithoutPosts('transcrever áudio e vídeo')
    expect(searched).toHaveTextContent('nenhum post no acervo')
    expect(searched).toHaveTextContent('Links conferidos neste tema: 4 em português · 1 em inglês')
    expect(searched).toHaveTextContent('Fora do acervo neste tema:')
    const neverCollected = findThemeWithoutPosts('ata e resumo')
    expect(neverCollected).toHaveTextContent('ainda sem coleta')
    expect(neverCollected).not.toHaveTextContent('Links conferidos')
  })

  it('should count the posts of a theme without measured language', async () => {
    renderCollected(
      [buildInstagramPost({ language: null }), buildInstagramPost({ code: 'en', language: InstagramLanguage.ENGLISH })],
      [{ topic: InstagramTopic.AI_MEETING_NOTES, byLanguage: { pt: 0, en: 1 } }],
    )
    await findLoadedLibrary()

    expect(findThemeToggle('anotar reunião com IA')).toHaveTextContent(
      '0 em português · 1 em inglês · 1 de idioma não medido',
    )
  })
})

describe('PostLibrary, posts without a confirmed topic', () => {
  const refusedLink = 'https://www.instagram.com/p/exemplo-recusado/'
  const uncheckedLink = 'https://www.instagram.com/p/exemplo-sem-conferencia/'
  const unconfirmedPosts: InstagramUnconfirmedPost[] = [
    {
      ...buildInstagramPost({ code: 'exemplo-recusado', account: 'conta-ficticia', topics: [] }),
      topicChecks: [
        { topic: InstagramTopic.AI_MEETING_NOTES, reason: 'Anotação inventada do exemplo' },
        { topic: InstagramTopic.TRANSCRIPTION, reason: 'Outra anotação inventada' },
      ],
    },
    { ...buildInstagramPost({ code: 'exemplo-sem-conferencia', topics: [] }), topicChecks: [] },
  ]

  function renderWithUnconfirmed(posts: InstagramLibraryPost[], unconfirmed = unconfirmedPosts) {
    const library = { ...buildLibrary(posts), postsWithoutConfirmedTopic: unconfirmed }
    return renderPostLibrary({ [libraryRoute]: { body: library } })
  }

  async function findBlock() {
    const title = await screen.findByText('Posts sem tema confirmado')
    return title.closest('details')!
  }

  it('should list each of them apart, with link, tag and collection annotation', async () => {
    renderWithUnconfirmed([buildInstagramPost({ code: 'exemplo-confirmado' })])
    const block = await findBlock()

    await userEvent.click(within(block).getByText('Posts sem tema confirmado'))

    expect(block).toHaveAttribute('open')
    expect(block).toHaveTextContent('2 posts')
    expect(block).toHaveTextContent(
      'Foram gravados, mas nenhum tema foi confirmado. Não entram nas contagens por tema.',
    )
    const links = within(block).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([refusedLink, uncheckedLink])
    expect(within(block).getAllByText('tema não confirmado')).toHaveLength(2)
    expect(block).toHaveTextContent('@conta-ficticia')
    expect(block).toHaveTextContent(
      'tema conferido: anotar reunião com IA · anotação da coleta: Anotação inventada do exemplo',
    )
    expect(block).toHaveTextContent('anotação da coleta: Outra anotação inventada')
    expect(within(block).getAllByText('nenhum tema conferido na coleta')).toHaveLength(1)
  })

  it('should flag one that is no longer available', async () => {
    renderWithUnconfirmed(
      [buildInstagramPost({ code: 'exemplo-confirmado' })],
      [{ ...unconfirmedPosts[0]!, unavailableSince: '2026-12-22T12:00:00.000Z' }],
    )
    const block = await findBlock()

    expect(
      within(block).getByText('post não disponível no Instagram, visto em 22/12/2026'),
    ).toBeInTheDocument()
  })

  it('should keep them out of the library counts and of every theme', async () => {
    renderWithUnconfirmed([buildInstagramPost({ code: 'exemplo-confirmado' })])
    await findBlock()

    expect(screen.getByText(/^1 post real em 1 de 24 temas/)).toBeInTheDocument()
    await userEvent.click(findThemeToggle('anotar reunião com IA'))
    expect(screen.getAllByRole('link', { name: /exemplo-recusado/ })).toHaveLength(1)
  })

  it('should not show the block without such posts', async () => {
    renderWithUnconfirmed([buildInstagramPost()], [])
    await findLoadedLibrary()

    expect(screen.queryByText('Posts sem tema confirmado')).not.toBeInTheDocument()
  })

  it('should show the empty library and the block when no post has a confirmed topic', async () => {
    renderWithUnconfirmed([])
    const block = await findBlock()

    expect(screen.getByText('Esta coleta ainda não tem post no acervo.')).toBeInTheDocument()
    expect(within(block).getAllByRole('link')).toHaveLength(2)
  })

  it('should keep the block, out of the filtered total, while a filter is on', async () => {
    renderWithUnconfirmed([buildInstagramPost({ code: 'exemplo-confirmado' })])
    const block = await findBlock()

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Idioma' }),
      InstagramLanguage.PORTUGUESE,
    )

    expect(
      screen.getByRole('heading', { level: 3, name: '1 post com este filtro' }),
    ).toBeInTheDocument()
    expect(block).toBeInTheDocument()
    expect(within(block).getAllByRole('link')).toHaveLength(2)
  })
})
