import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  InstagramOpeningType,
  InstagramLanguage,
  InstagramProductMoment,
  type InstagramComparisons,
  type InstagramLanguageSummary,
  type InstagramSubjectGap,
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
    expect(
      account.getByText(
        'poucos posts para concluir: 31 a 60 s (1 vídeo, 2 entre os melhores, 0,9 vez o normal)',
      ),
    ).toBeInTheDocument()
    expect(account.queryByText(/sem a anotação/)).not.toBeInTheDocument()
  })

  it('keeps the numbers and the dominant brand of the options with few posts', async () => {
    renderPage({
      bestAgainstCommon: buildBestAgainstCommon(
        [
          buildOption({
            videos: codes('video', 20),
            best: codes('video', 2),
            typicalTimesNormal: 1.1,
            verdict: 'few-posts',
            dominantBrand: { name: 'tl;dv', count: 12, total: 20 },
          }),
          buildOption({
            option: 'over-60',
            videos: ['video1'],
            best: [],
            typicalTimesNormal: null,
            verdict: 'few-posts',
          }),
        ],
        3,
        30,
      ),
    })

    const account = within(await findAccount('5.3'))

    expect(
      account.getByText(
        'poucos posts para concluir: 16 a 30 s (20 vídeos, 2 entre os melhores, 1,1 vez o normal), 12 de 20 são da tl;dv; mais de 60 s (1 vídeo, 0 entre os melhores)',
      ),
    ).toBeInTheDocument()
  })

  it('says there is no comparable video instead of counting none among the best', async () => {
    renderPage({
      bestAgainstCommon: buildBestAgainstCommon(
        [
          buildOption({
            videos: ['video1'],
            best: [],
            common: [],
            typicalTimesNormal: null,
            verdict: 'few-posts',
          }),
        ],
        0,
        0,
      ),
    })

    const account = within(await findAccount('5.3'))

    expect(
      account.getByText('poucos posts para concluir: 16 a 30 s (1 vídeo, nenhum comparável)'),
    ).toBeInTheDocument()
  })

  it('says how many comparable videos miss each annotation', async () => {
    renderPage({
      bestAgainstCommon: {
        ...buildBestAgainstCommon([]),
        characteristics: [
          {
            characteristic: 'duration',
            best: codes('best', 12),
            common: codes('common', 43),
            options: [],
          },
          {
            characteristic: 'opening',
            best: codes('best', 6),
            common: codes('common', 40),
            options: [],
          },
          { characteristic: 'ending', best: [], common: [], options: [] },
        ],
      },
    })

    const account = within(await findAccount('5.3'))

    expect(
      account.getByText('Comparáveis sem a anotação: abertura 9, final 55.'),
    ).toBeInTheDocument()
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
    expect(account.getByText(/1 vídeo ficou fora/)).toHaveTextContent(
      'Melhores, comuns e vezes o normal contam só vídeos das marcas. Nas colunas de criadores e empresas, o Instagram tende a mostrar os vídeos que já foram bem, e parte deles foi escolhida por ser a mais vista.',
    )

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

  it('does not count an opening without comparable videos among the best and common', async () => {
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
                best: [],
                common: [],
                typicalTimesNormal: null,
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

    expect(table).toHaveTextContent('1 vídeo · nenhum comparável')
    expect(table).not.toHaveTextContent('entre os melhores')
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
            comparableVideos: 2,
            commentsPerThousandViews: 3.4,
            measuredCommentVideos: 1,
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
        name: 'produto antes do fim 2 2 1,5 (2 vídeos) 3,4 (1 vídeo) 25% (5 de 20 lidos)',
      }),
    ).toBeInTheDocument()
    expect(
      await account.findByRole('button', {
        name: 'produto antes do fim: ver os 2 posts no acervo',
      }),
    ).toBeInTheDocument()
  })

  it('says how many videos miss the moment of the product', async () => {
    renderPage({ product: { groups: [buildProductGroup()], unclassifiedVideos: 60 } })

    const account = within(await findAccount('5.2'))

    expect(account.getByRole('table')).toBeInTheDocument()
    expect(account.getByText('60 vídeos sem essa anotação.')).toBeInTheDocument()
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

function buildLanguage(
  overrides: Partial<InstagramLanguageSummary> = {},
): InstagramLanguageSummary {
  return {
    language: InstagramLanguage.PORTUGUESE,
    readPosts: 12,
    watchedVideos: 0,
    brandPosts: 0,
    rows: [],
    ...overrides,
  }
}

function buildGap(overrides: Partial<InstagramSubjectGap> = {}): InstagramSubjectGap {
  return {
    subject: 'avisar da gravação',
    mentions: 6,
    sources: [
      { kind: 'page', reference: 'https://example.com/forum', mentions: 4 },
      { kind: 'post', reference: 'post2', mentions: 2 },
    ],
    offer: ['post1'],
    handledBy: ['tldv'],
    typicalTimesNormal: null,
    missing: [],
    ...overrides,
  }
}

function buildSubjects(
  overrides: Partial<InstagramComparisons['subjects']> = {},
): InstagramComparisons['subjects'] {
  return {
    names: [],
    libraryPosts: 64,
    classifiedPosts: 10,
    gaps: [],
    closest: [],
    crowded: [],
    crowdedCoverage: { comparableVideos: 0, withSubject: 0, withOpening: 0, undecided: 0 },
    ...overrides,
  }
}

describe('tone by language in question 5.5', () => {
  it('shows each language with the total and an example in each row', async () => {
    const example = { code: 'post1', link: 'https://example.com/post1' }
    renderPage({
      languages: [
        buildLanguage({
          watchedVideos: 8,
          brandPosts: 5,
          rows: [
            { kind: 'format', option: 'carousel', count: 2, total: 5, example },
            { kind: 'tone', option: 'didactic', count: 3, total: 8, example },
            { kind: 'video-kind', option: 'talking-head', count: 1, total: 8, example },
            { kind: 'who-appears', option: 'hands-only', count: 4, total: 8, example },
          ],
        }),
      ],
    })

    const table = within(
      within(await findAccount('5.5')).getByRole('table', { name: 'Posts em português' }),
    )

    for (const name of [
      'formato carrossel 2 de 5 posts de marca ver post ↗',
      'tom didático 3 de 8 vídeos assistidos ver post ↗',
      'tipo de vídeo pessoa falando para a câmera 1 de 8 vídeos assistidos ver post ↗',
      'quem aparece só mãos 4 de 8 vídeos assistidos ver post ↗',
    ]) {
      expect(table.getByRole('row', { name })).toBeInTheDocument()
    }
    expect(
      screen.getByText('Em português: 12 posts lidos do acervo e das marcas'),
    ).toBeInTheDocument()
    expect(
      within(await findAccount('5.5')).queryByText(/sem essa anotação|Sem anotação/),
    ).not.toBeInTheDocument()
  })

  it('counts each annotation over the annotated videos and says how many are without it', async () => {
    const example = { code: 'post1', link: 'https://example.com/post1' }
    renderPage({
      languages: [
        buildLanguage({
          readPosts: 1,
          watchedVideos: 65,
          rows: [{ kind: 'tone', option: 'humor', count: 3, total: 4, example }],
        }),
      ],
    })

    const account = within(await findAccount('5.5'))

    expect(
      account.getByRole('row', {
        name: 'tom humor 3 de 4 vídeos anotados · 61 sem essa anotação ver post ↗',
      }),
    ).toBeInTheDocument()
    expect(
      account.getByText('Sem anotação em nenhum vídeo assistido: tipo de vídeo, quem aparece.'),
    ).toBeInTheDocument()
    expect(
      account.getByText('Em português: 1 post lido do acervo e das marcas'),
    ).toBeInTheDocument()
  })

  it('says in one line for each language that no video has the annotations', async () => {
    renderPage({
      languages: [
        buildLanguage({ watchedVideos: 1 }),
        buildLanguage({
          language: InstagramLanguage.ENGLISH,
          watchedVideos: 7,
          brandPosts: 3,
          rows: [
            {
              kind: 'format',
              option: 'video',
              count: 3,
              total: 3,
              example: { code: 'post1', link: 'https://example.com/post1' },
            },
          ],
        }),
      ],
    })

    const account = within(await findAccount('5.5'))

    expect(
      account.getByText(
        '1 vídeo assistido, nenhum com tom, tipo de vídeo ou quem aparece anotado.',
      ),
    ).toBeInTheDocument()
    expect(
      account.getByText(
        '7 vídeos assistidos, nenhum com tom, tipo de vídeo ou quem aparece anotado.',
      ),
    ).toBeInTheDocument()
    expect(account.getByRole('table', { name: 'Posts em inglês' })).toBeInTheDocument()
    expect(account.queryByRole('table', { name: 'Posts em português' })).not.toBeInTheDocument()
  })
})

describe('subjects with little offer in question 7.1', () => {
  it('shows demand, sources, offer, who treats it and the result of each subject', async () => {
    renderPage({ subjects: buildSubjects({ gaps: [buildGap()] }) })

    const account = within(await findAccount('7.1'))
    const gap = account.getByRole('listitem')

    for (const text of [
      'Procura: 6 menções em 2 fontes',
      'Oferta: 1 de 64 posts do acervo',
      'Quem já trata: @tldv',
      'Resultado típico: poucos posts para concluir',
    ]) {
      expect(within(gap).getByText(text)).toBeInTheDocument()
    }
    expect(
      await account.findByRole('button', { name: 'avisar da gravação: ver o post no acervo' }),
    ).toBeInTheDocument()
    expect(
      account.getByRole('button', {
        name: 'comentários sobre avisar da gravação: ver o post no acervo',
      }),
    ).toBeInTheDocument()
    expect(account.getByText('10 de 64 posts do acervo com assunto anotado')).toBeInTheDocument()
  })

  it('lists every source of the count with its mentions and link', async () => {
    renderPage({
      subjects: buildSubjects({
        gaps: [
          buildGap({
            mentions: 7,
            sources: [
              { kind: 'page', reference: 'https://example.com/forum', mentions: 4 },
              { kind: 'post', reference: 'post1', mentions: 2 },
              { kind: 'post', reference: 'outside1', mentions: 1 },
            ],
          }),
        ],
      }),
    })

    const account = within(await findAccount('7.1'))
    await account.findByRole('button', { name: /^comentários sobre avisar da gravação/ })
    const links = within(account.getByRole('listitem')).getAllByRole('link')

    expect(
      links.map((link) => [link.parentElement?.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['ver página ↗ 4 menções', 'https://example.com/forum'],
      ['ver post ↗ 2 menções', 'https://www.instagram.com/p/post1/'],
      ['ver post ↗ 1 menção', 'https://www.instagram.com/p/outside1/'],
    ])
  })

  it('links the comment posts that are not in the library', async () => {
    renderPage({
      subjects: buildSubjects({
        gaps: [
          buildGap({
            sources: [{ kind: 'post', reference: 'outside1', mentions: 7 }],
            offer: ['outside2', 'outside3'],
            handledBy: [],
          }),
        ],
      }),
    })

    const gap = within(within(await findAccount('7.1')).getByRole('listitem'))

    expect(gap.getByRole('link', { name: 'ver post ↗' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/p/outside1/',
    )
    expect(gap.getByText('Quem já trata: conta não identificada')).toBeInTheDocument()
  })

  it('says that no account treats a subject without offer', async () => {
    renderPage({ subjects: buildSubjects({ gaps: [buildGap({ offer: [], handledBy: [] })] }) })

    const account = within(await findAccount('7.1'))

    expect(account.getByText('Quem já trata: nenhuma conta do acervo')).toBeInTheDocument()
  })

  it('shows the closest subjects and what each one still misses', async () => {
    renderPage({
      subjects: buildSubjects({
        closest: [
          buildGap({
            subject: 'resumo em áudio',
            mentions: 1,
            sources: [{ kind: 'post', reference: 'post1', mentions: 1 }],
            missing: ['mentions', 'sources', 'offer-too-large'],
          }),
          buildGap({ subject: 'ata por e-mail', missing: ['offer-not-measured'] }),
        ],
      }),
    })

    const account = within(await findAccount('7.1'))

    expect(account.getByText('Nenhum espaço vazio com evidência suficiente.')).toBeInTheDocument()
    expect(account.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'resumo em áudio: tem 1 menção, são precisas 5; tem 1 fonte, são precisas 2; aparece em mais de 5% do acervo',
      'ata por e-mail: falta anotar o assunto de 54 posts do acervo',
    ])
  })

  it('says that the library is too small when every post has a subject', async () => {
    renderPage({
      subjects: buildSubjects({
        libraryPosts: 12,
        classifiedPosts: 12,
        closest: [buildGap({ missing: ['offer-not-measured'] })],
      }),
    })

    const account = within(await findAccount('7.1'))

    expect(account.getByRole('listitem')).toHaveTextContent('o acervo tem menos de 20 posts')
  })

  it('says in one line that no subject has demand', async () => {
    renderPage({ subjects: buildSubjects() })

    const account = within(await findAccount('7.1'))

    expect(
      account.getByText(
        'Nenhum espaço vazio com evidência suficiente. Nenhum assunto com procura anotada. 10 de 64 posts do acervo com assunto anotado.',
      ),
    ).toBeInTheDocument()
  })
})

describe('crowded subjects and openings in question 7.2', () => {
  it('shows each crowded item with its brands and videos', async () => {
    renderPage({
      subjects: buildSubjects({
        crowded: [
          {
            kind: 'opening',
            name: InstagramOpeningType.QUESTION,
            brands: ['tl;dv', 'Otter', 'Fathom', 'Fireflies'],
            videos: ['post1', 'post2'],
            typicalTimesNormal: 0.8,
          },
        ],
      }),
    })

    const account = within(await findAccount('7.2'))

    expect(
      account.getByRole('row', {
        name: 'pergunta abertura tl;dv, Otter, Fathom, Fireflies 2 0,8',
      }),
    ).toBeInTheDocument()
    expect(
      await account.findByRole('button', {
        name: 'abertura pergunta: ver os 2 posts no acervo',
      }),
    ).toBeInTheDocument()
  })

  it.each([
    [
      'too few comparable videos',
      { comparableVideos: 1, withSubject: 1, withOpening: 1, undecided: 0 },
      'Poucos posts para concluir: 1 vídeo de marca comparável; 1 com assunto e 1 com abertura anotados.',
    ],
    [
      'no annotation',
      { comparableVideos: 8, withSubject: 0, withOpening: 0, undecided: 0 },
      'Poucos posts para concluir: 8 vídeos de marca comparáveis; 0 com assunto e 0 com abertura anotados.',
    ],
    [
      '4 videos with subject',
      { comparableVideos: 8, withSubject: 4, withOpening: 8, undecided: 0 },
      'Poucos posts para concluir: 8 vídeos de marca comparáveis; 4 com assunto e 8 com abertura anotados.',
    ],
    [
      '4 videos with opening',
      { comparableVideos: 8, withSubject: 8, withOpening: 4, undecided: 0 },
      'Poucos posts para concluir: 8 vídeos de marca comparáveis; 8 com assunto e 4 com abertura anotados.',
    ],
    [
      'an item without typical result',
      { comparableVideos: 8, withSubject: 8, withOpening: 8, undecided: 1 },
      'Poucos posts para concluir: 8 vídeos de marca comparáveis; 8 com assunto e 8 com abertura anotados. 1 item de 4 marcas ou mais tem menos de 5 vídeos.',
    ],
    [
      '5 annotated videos of each',
      { comparableVideos: 5, withSubject: 5, withOpening: 5, undecided: 0 },
      'Nenhum assunto ou abertura usado por 4 marcas ou mais com resultado até o normal, entre os 5 vídeos com assunto anotado e os 5 com abertura anotada.',
    ],
    [
      '5 annotated videos among more comparable ones',
      { comparableVideos: 8, withSubject: 5, withOpening: 5, undecided: 0 },
      'Nenhum assunto ou abertura usado por 4 marcas ou mais com resultado até o normal, entre os 5 vídeos com assunto anotado e os 5 com abertura anotada.',
    ],
    [
      'one video without opening among 40',
      { comparableVideos: 40, withSubject: 40, withOpening: 39, undecided: 0 },
      'Nenhum assunto ou abertura usado por 4 marcas ou mais com resultado até o normal, entre os 40 vídeos com assunto anotado e os 39 com abertura anotada.',
    ],
    [
      'one video without subject among 40',
      { comparableVideos: 40, withSubject: 39, withOpening: 40, undecided: 0 },
      'Nenhum assunto ou abertura usado por 4 marcas ou mais com resultado até o normal, entre os 39 vídeos com assunto anotado e os 40 com abertura anotada.',
    ],
  ])('says in one line that nothing is crowded with %s', async (_case, crowdedCoverage, text) => {
    renderPage({ subjects: buildSubjects({ crowdedCoverage }) })

    const account = within(await findAccount('7.2'))

    expect(account.getByText(text)).toBeInTheDocument()
    expect(account.queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows the crowded item together with the partial coverage', async () => {
    renderPage({
      subjects: buildSubjects({
        crowded: [
          {
            kind: 'subject',
            name: 'resumo por e-mail',
            brands: ['tl;dv', 'Otter', 'Fathom', 'Fireflies'],
            videos: codes('post', 5),
            typicalTimesNormal: 1,
          },
        ],
        crowdedCoverage: { comparableVideos: 8, withSubject: 6, withOpening: 0, undecided: 0 },
      }),
    })

    const account = within(await findAccount('7.2'))

    expect(account.getByRole('table')).toBeInTheDocument()
    expect(
      account.getByText('8 vídeos de marca comparáveis; 6 com assunto e 0 com abertura anotados.'),
    ).toBeInTheDocument()
  })
})
