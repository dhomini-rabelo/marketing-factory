import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  InstagramOpeningType,
  InstagramProductMoment,
  type InstagramComparisons,
  type InstagramOptionComparison,
  type InstagramProductGroup,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { PostSelectionProvider } from '@/pages/instagram/components/post-library/post-selection-provider'
import { ComparisonBlock } from '@/pages/instagram/components/questions/comparisons/comparison-block'
import { LibraryFilterButton } from '@/pages/instagram/components/questions/comparisons/library-filter-button'
import { Questions } from '@/pages/instagram/components/questions/questions'
import {
  buildInstagramAnswer,
  buildInstagramCollectionSummary,
  buildInstagramComparisons,
  buildInstagramLibrary,
  buildInstagramPost,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const collectionsRoute = `GET ${API_ROUTES.instagram.collections('p1')}`
const comparisonsRoute = `GET ${API_ROUTES.instagram.comparisons('p1', 'c1')}`
const libraryRoute = `GET ${API_ROUTES.instagram.library('p1', 'c1')}`

const serverError = {
  status: 500,
  body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } },
}

const library = buildInstagramLibrary({
  posts: [buildInstagramPost({ code: 'post1' }), buildInstagramPost({ code: 'post2' })],
})

function renderBlock(routes: MockRoutes, codes: string[] = []) {
  mockApi({
    [collectionsRoute]: {
      body: { collections: [buildInstagramCollectionSummary()] },
    },
    [libraryRoute]: { body: library },
    [comparisonsRoute]: { body: buildInstagramComparisons() },
    ...routes,
  })

  return renderWithProviders(
    <PostSelectionProvider collectionId="c1">
      <PostLibrary collectionId="c1" />
      <ComparisonBlock questionId="5.3">
        {() => <LibraryFilterButton codes={codes} about="pergunta" />}
      </ComparisonBlock>
    </PostSelectionProvider>,
    { initialEntry: '/projects/p1', routePath: '/projects/:projectId' },
  )
}

function findBlock() {
  return screen.findByRole('group', { name: 'Conta do app da pergunta 5.3' })
}

describe('comparison block', () => {
  it('shows the title with the date of the latest reading', async () => {
    renderBlock({})

    expect(await screen.findByText('Conta do app · leitura de 20/12/2026')).toBeInTheDocument()
  })

  it('shows the failure and reads again on request', async () => {
    let attempts = 0
    const { user } = renderBlock({
      [comparisonsRoute]: () => {
        attempts += 1
        return attempts === 1 ? serverError : { body: buildInstagramComparisons() }
      },
    })
    const block = within(await findBlock())

    await user.click(await block.findByRole('button', { name: 'Tentar de novo a conta' }))

    expect(await screen.findByText('Conta do app · leitura de 20/12/2026')).toBeInTheDocument()
    expect(block.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('filters the library by the posts of the account and says how many are there', async () => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn()
    const { user } = renderBlock({}, ['post1', 'post2', 'outside'])

    await user.click(
      await screen.findByRole('button', {
        name: 'pergunta: ver 2 de 3 no acervo',
      }),
    )

    expect(
      await screen.findByRole('heading', { name: '2 posts com este filtro' }),
    ).toBeInTheDocument()
  })

  it('names a single post and hides the button when no post is in the library', async () => {
    renderBlock({}, ['post1'])

    expect(
      await screen.findByRole('button', {
        name: 'pergunta: ver o post no acervo',
      }),
    ).toBeInTheDocument()
  })

  it('shows no button for posts outside the library', async () => {
    renderBlock({}, ['outside'])

    await screen.findByText('Conta do app · leitura de 20/12/2026')

    expect(screen.queryByRole('button', { name: /^pergunta:/ })).not.toBeInTheDocument()
  })
})

const answersRoute = `GET ${API_ROUTES.instagram.answers('p1', 'c1')}`

function codes(prefix: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => `${prefix}${index + 1}`)
}

function buildOption(
  overrides: Partial<InstagramOptionComparison> = {},
): InstagramOptionComparison {
  return {
    option: '16-to-30',
    videos: codes('video', 9),
    best: codes('video', 2),
    common: codes('common', 7),
    typicalTimesNormal: 0.9,
    verdict: 'no-clear-difference',
    dominantBrand: null,
    ...overrides,
  }
}

function buildBestAgainstCommon(
  options: InstagramOptionComparison[],
  best = 12,
  common = 43,
): InstagramComparisons['bestAgainstCommon'] {
  return {
    watchedBrandVideos: 60,
    comparableBrandVideos: best + common,
    best: codes('best', best),
    common: codes('common', common),
    characteristics: [
      {
        characteristic: 'duration',
        best: codes('best', best),
        common: codes('common', common),
        options,
      },
    ],
  }
}

function buildProductGroup(overrides: Partial<InstagramProductGroup> = {}): InstagramProductGroup {
  return {
    productMoment: InstagramProductMoment.NONE,
    videos: ['post1'],
    accounts: 1,
    typicalTimesNormal: null,
    comparableVideos: 0,
    commentsPerThousandViews: null,
    measuredCommentVideos: 0,
    toolComments: { count: 0, read: 1, share: null },
    ...overrides,
  }
}

const openings: InstagramComparisons['openings'] = {
  unclassifiedVideos: 1,
  rows: [
    {
      openingType: InstagramOpeningType.QUESTION,
      brands: ['post1'],
      creators: ['post2'],
      companies: [],
      byBrand: [{ competitorId: 'tl;dv', name: 'tl;dv', count: 1 }],
      examples: [
        {
          code: 'post1',
          link: 'https://example.com/post1',
          account: 'tldv',
          firstSentence: 'Você anota?',
        },
      ],
    },
  ],
}

function renderPage(overrides: Partial<InstagramComparisons>, routes: MockRoutes = {}) {
  mockApi({
    [collectionsRoute]: {
      body: { collections: [buildInstagramCollectionSummary()] },
    },
    [libraryRoute]: { body: library },
    [comparisonsRoute]: { body: buildInstagramComparisons(overrides) },
    ...routes,
  })

  return renderWithProviders(
    <PostSelectionProvider collectionId="c1">
      <PostLibrary collectionId="c1" />
      <Questions />
    </PostSelectionProvider>,
    { initialEntry: '/projects/p1', routePath: '/projects/:projectId' },
  )
}

async function findAccount(questionId: string) {
  const block = await screen.findByRole('group', {
    name: `Conta do app da pergunta ${questionId}`,
  })
  await within(block).findByText(/leitura de/)

  return block
}

describe('best videos against the common ones and openings in question 5.3', () => {
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('reads what appears more or less among the best, with totals and dominant brand', async () => {
    renderPage({
      bestAgainstCommon: buildBestAgainstCommon([
        buildOption({
          option: 'up-to-15',
          videos: codes('post', 14),
          best: codes('post', 5),
          common: codes('other', 8),
          typicalTimesNormal: 1.2,
          verdict: 'more',
          dominantBrand: { name: 'tl;dv', count: 9, total: 14 },
        }),
        buildOption({
          option: 'over-60',
          typicalTimesNormal: null,
          verdict: 'less',
        }),
      ]),
    })

    const account = await findAccount('5.3')

    expect(account).toHaveTextContent(
      '55 vídeos de marca comparáveis (60 assistidos): 12 entre os melhores e 43 entre os comuns.',
    )
    expect(account).toHaveTextContent(
      'até 15 s: aparece mais entre os melhores. 5 de 12 entre os melhores, 8 de 43 entre os comuns. Resultado típico: 1,2 vez o normal. 9 de 14 são da tl;dv.',
    )
    expect(account).toHaveTextContent(
      'mais de 60 s: aparece menos entre os melhores. 2 de 12 entre os melhores, 7 de 43 entre os comuns. Resultado típico: poucos posts para concluir.',
    )
  })

  it('joins the options without difference and the ones with few posts in one line each', async () => {
    renderPage({
      bestAgainstCommon: buildBestAgainstCommon([
        buildOption(),
        buildOption({
          option: '31-to-60',
          videos: ['video1'],
          verdict: 'few-posts',
        }),
      ]),
    })

    const account = within(await findAccount('5.3'))

    expect(
      account.getByText(
        'sem diferença clara: 16 a 30 s (9 vídeos, 2 entre os melhores, 0,9 vez o normal)',
      ),
    ).toBeInTheDocument()
    expect(account.getByText('poucos posts para concluir: 31 a 60 s (1 vídeo)')).toBeInTheDocument()
  })

  it('says why the comparison cannot conclude and still shows the opening table', async () => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn()
    const { user } = renderPage({
      bestAgainstCommon: buildBestAgainstCommon([], 1, 3),
      openings,
    })

    const account = within(await findAccount('5.3'))

    expect(
      account.getByText(
        'Poucos posts para concluir: 1 melhor e 3 comuns entre 4 vídeos de marca comparáveis (60 assistidos). São precisos 5 de cada.',
      ),
    ).toBeInTheDocument()
    const table = within(account.getByRole('table', { name: 'Como os vídeos abrem' }))
    expect(table.getByRole('rowheader', { name: 'pergunta' })).toBeInTheDocument()
    expect(table.getByText('tl;dv: 1')).toBeInTheDocument()
    expect(table.getByRole('link', { name: /ver post/ })).toHaveAttribute(
      'href',
      'https://example.com/post1',
    )
    expect(account.getByText(/1 vídeo ficou fora/)).toBeInTheDocument()

    await user.click(
      await table.findByRole('button', {
        name: 'abertura pergunta: ver os 2 posts no acervo',
      }),
    )

    expect(
      await screen.findByRole('heading', { name: '2 posts com este filtro' }),
    ).toBeInTheDocument()
  })

  it('shows the counts, the best and common ones and the typical result of the brands', async () => {
    renderPage({
      bestAgainstCommon: {
        ...buildBestAgainstCommon([]),
        characteristics: [
          {
            characteristic: 'opening',
            best: codes('best', 12),
            common: codes('common', 43),
            options: [
              buildOption({
                option: 'pergunta',
                videos: ['post1'],
                best: ['post1'],
                common: [],
              }),
            ],
          },
        ],
      },
      openings,
    })

    const table = within(await findAccount('5.3')).getByRole('table', {
      name: 'Como os vídeos abrem',
    })

    expect(table).toHaveTextContent(
      '1 vídeo · 1 de 12 entre os melhores · 0 de 43 entre os comuns · 0,9 vez o normal',
    )
  })

  it('says in one line that no video has the opening and the account type', async () => {
    renderPage({ openings: { rows: [], unclassifiedVideos: 7 } })

    const account = within(await findAccount('5.3'))

    expect(
      account.getByText('Nenhum vídeo com abertura e tipo de conta anotados; 7 sem uma das duas.'),
    ).toBeInTheDocument()
    expect(account.queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows the recorded answer together with the account of the app', async () => {
    renderPage(
      {},
      {
        [answersRoute]: {
          body: { answers: [buildInstagramAnswer({ questionId: '5.3' })] },
        },
      },
    )

    expect(await findAccount('5.3')).toBeInTheDocument()
    expect(await screen.findByText('Quem vende anota reunião com aplicativo.')).toBeInTheDocument()
  })

  it('keeps the question and offers to read again when the account fails', async () => {
    renderPage({}, { [comparisonsRoute]: serverError })

    const account = within(
      await screen.findByRole('group', {
        name: 'Conta do app da pergunta 5.3',
      }),
    )

    expect(
      await account.findByRole('button', { name: 'Tentar de novo a conta' }),
    ).toBeInTheDocument()
  })
})

describe('videos with and without the product in question 5.2', () => {
  it('shows one row for each moment of the product', async () => {
    renderPage({
      product: {
        unclassifiedVideos: 0,
        groups: [
          buildProductGroup(),
          buildProductGroup({
            productMoment: InstagramProductMoment.BEFORE_END,
            videos: ['post1', 'post2'],
            accounts: 2,
            typicalTimesNormal: 1.5,
            commentsPerThousandViews: 3.4,
            toolComments: { count: 5, read: 20, share: 0.25 },
          }),
        ],
      },
    })

    const account = within(await findAccount('5.2'))

    expect(
      account.getByRole('row', {
        name: 'sem produto 1 1 poucos posts para concluir poucos posts para concluir não dá para dizer (1 comentário lido)',
      }),
    ).toBeInTheDocument()
    expect(
      account.getByRole('row', {
        name: 'produto antes do fim 2 2 1,5 3,4 25% (5 de 20 lidos)',
      }),
    ).toBeInTheDocument()
    expect(
      await account.findByRole('button', {
        name: 'produto antes do fim: ver os 2 posts no acervo',
      }),
    ).toBeInTheDocument()
  })

  it('says in one line that no video has the moment of the product', async () => {
    renderPage({
      product: {
        groups: [buildProductGroup({ videos: [] })],
        unclassifiedVideos: 12,
      },
    })

    const account = within(await findAccount('5.2'))

    expect(
      account.getByText('Nenhum vídeo com o momento do produto anotado; 12 sem essa anotação.'),
    ).toBeInTheDocument()
    expect(account.queryByRole('table')).not.toBeInTheDocument()
  })
})
