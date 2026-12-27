import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  InstagramAnswerState,
  InstagramExternalExcerptKind,
  InstagramVisualKind,
  type InstagramAnswer,
  type InstagramVisual,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { PostSelectionProvider } from '@/pages/instagram/components/post-library/post-selection-provider'
import { QuestionBrandLinks } from '@/pages/instagram/components/questions/question-brand-links'
import { Questions } from '@/pages/instagram/components/questions/questions'
import {
  buildInstagramAnswer,
  buildInstagramCollectionSummary,
  buildInstagramComparisons,
  buildInstagramCreators,
  buildInstagramExternalPages,
  buildInstagramLibrary,
  buildInstagramPost,
} from '@/pages/instagram/utils/__tests__/instagram-factory'
import { LIBRARY_SECTION } from '@/pages/instagram/utils/research-sections'

const LOADING = 'Carregando as respostas da pesquisa...'
const UNRECORDED = 'ainda sem resposta no app'

const competitorsReply = {
  body: {
    approval: 'approved',
    competitors: [
      { id: 'tl;dv', name: 'tl;dv' },
      { id: 'otter.ai', name: 'Otter.ai' },
    ],
  },
}

const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }

function renderRoutes(answersReply: Parameters<typeof mockApi>[0][string]) {
  mockApi({
    [`GET ${API_ROUTES.instagram.collections('p1')}`]: {
      body: { collections: [buildInstagramCollectionSummary()] },
    },
    [`GET ${API_ROUTES.instagram.externalPages('p1', 'c1')}`]: {
      body: buildInstagramExternalPages({ pages: [] }),
    },
    [`GET ${API_ROUTES.instagram.creators('p1', 'c1')}`]: {
      body: buildInstagramCreators({ creators: [] }),
    },
    [`GET ${API_ROUTES.instagram.library('p1', 'c1')}`]: {
      body: buildInstagramLibrary({
        posts: ['post1', 'post2', 'post3'].map((code) => buildInstagramPost({ code })),
      }),
    },
    [`GET ${API_ROUTES.competitors.list('p1')}`]: competitorsReply,
    [`GET ${API_ROUTES.instagram.answers('p1', 'c1')}`]: answersReply,
    [`GET ${API_ROUTES.instagram.comparisons('p1', 'c1')}`]: {
      body: buildInstagramComparisons(),
    },
  })

  const page = (
    <PostSelectionProvider collectionId="c1">
      <div id={LIBRARY_SECTION.id}>
        <PostLibrary collectionId="c1" />
      </div>
      <Questions />
    </PostSelectionProvider>
  )

  return renderWithProviders(page, {
    initialEntry: '/projects/p1',
    routePath: '/projects/:projectId',
  })
}

async function renderAnswers(answers: InstagramAnswer[]) {
  const view = renderRoutes({ body: { answers } })
  await waitFor(() => expect(screen.queryByText(LOADING)).not.toBeInTheDocument())
  await screen.findByText('1.1', { selector: 'span' })

  return view
}

function findQuestion(id: string): HTMLElement {
  const item = document.getElementById(`pergunta-${id}`)
  if (!item) throw new Error(`question ${id} not found`)
  return item
}

async function renderVisual(visual: InstagramVisual) {
  await renderAnswers([buildInstagramAnswer({ visuals: [visual] })])

  return within(await screen.findByRole('figure', { name: visual.title }))
}

describe('Question answers', () => {
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
    vi.restoreAllMocks()
  })

  it('shows an answered central question open, with market, certainty and sources', async () => {
    await renderAnswers([buildInstagramAnswer()])

    const question = findQuestion('1.1')

    expect(question).toHaveTextContent('Brasil e exterior')
    expect(question).toHaveTextContent('Quem vende anota reunião com aplicativo.')
    expect(question).toHaveTextContent('certeza média. Só um post e uma página.')
    expect(question).toHaveTextContent('data não informada · mercado: Brasil')
    expect(within(question).getByRole('link', { name: 'Estudo ↗' })).toHaveAttribute(
      'href',
      'https://example.com/estudo',
    )
    expect(question).not.toHaveTextContent('citado por uma fonte')
    expect(question).not.toHaveTextContent(UNRECORDED)
    expect(findQuestion('1.2')).toHaveTextContent(UNRECORDED)
  })

  it('opens a cited post with the detail of the library', async () => {
    const { user } = await renderAnswers([buildInstagramAnswer()])
    const question = within(findQuestion('1.1'))

    const toggles = await question.findAllByRole('button', { expanded: false })
    await user.click(toggles[0])

    expect(question.getAllByRole('button', { expanded: true }).length).toBeGreaterThan(0)
  })

  it('links a cited post outside the library to its original', async () => {
    const answer = buildInstagramAnswer()
    const posts = [{ code: 'gone', link: 'https://www.instagram.com/p/gone/', account: 'fora' }]
    await renderAnswers([{ ...answer, sources: { ...answer.sources, posts } }])

    const link = await within(findQuestion('1.1')).findByRole('link', { name: 'fora ↗' })

    expect(link).toHaveAttribute('href', 'https://www.instagram.com/p/gone/')
    expect(findQuestion('1.1')).toHaveTextContent('fora do acervo')
  })

  it('filters the library by the posts of the answer, goes to it and clears', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const pattern = {
      title: 'Mostra a ata',
      detail: null,
      postCodes: ['post1', 'post3', 'gone'],
      countId: null,
    }
    const { user } = await renderAnswers([buildInstagramAnswer({ patterns: [pattern] })])
    const question = within(findQuestion('1.1'))

    await user.click(await question.findByRole('button', { name: 'ver os 2 posts desta resposta' }))

    expect(screen.getByRole('heading', { name: '2 posts com este filtro' })).toBeInTheDocument()
    expect(scrollIntoView).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'limpar filtros e voltar aos temas' }))

    expect(screen.queryByRole('heading', { name: /com este filtro/ })).not.toBeInTheDocument()
  })

  it('says that an answer without posts only uses pages outside Instagram', async () => {
    const answer = buildInstagramAnswer()
    await renderAnswers([{ ...answer, sources: { ...answer.sources, posts: [] } }])

    expect(findQuestion('1.1')).toHaveTextContent(
      'esta resposta usa só páginas de fora do Instagram',
    )
    expect(
      within(findQuestion('1.1')).queryByRole('button', { name: /desta resposta/ }),
    ).not.toBeInTheDocument()
  })

  it('says when a single source supports the answer', async () => {
    const answer = buildInstagramAnswer()
    await renderAnswers([{ ...answer, sources: { ...answer.sources, posts: [] } }])

    expect(findQuestion('1.1')).toHaveTextContent('citado por uma fonte')
  })

  it('marks a partial answer and shows what could not be known', async () => {
    await renderAnswers([
      buildInstagramAnswer({
        state: InstagramAnswerState.PARTIAL,
        unanswered: [{ item: 'Preço pago', reason: 'ninguém publica', step: null }],
      }),
    ])

    const question = findQuestion('1.1')

    expect(question).toHaveTextContent('resposta parcial')
    expect(question).toHaveTextContent('O que não deu para saber')
    expect(question).toHaveTextContent(
      'Preço pago · motivo: ninguém publica · nenhuma etapa responde',
    )
  })

  it('shows repeated unknown items without a repeated key error', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const gap = { item: 'outra conta', reason: 'sem perfil', step: null }
    await renderAnswers([buildInstagramAnswer({ unanswered: [gap, gap] })])

    expect(within(findQuestion('1.1')).getAllByText('outra conta')).toHaveLength(2)
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('shows an unanswered question with reason and step, without the unrecorded mark', async () => {
    const answer = buildInstagramAnswer()
    await renderAnswers([
      {
        ...answer,
        questionId: '1.2',
        state: InstagramAnswerState.UNANSWERED,
        answers: [],
        certainty: null,
        sources: { ...answer.sources, posts: [], facts: [] },
        unanswered: [{ item: 'Preço das marcas', reason: 'página fechada', step: 2 }],
      },
    ])

    const question = findQuestion('1.2')

    expect(question).toHaveTextContent('sem resposta')
    expect(question).toHaveTextContent('motivo: página fechada · etapa 2 · Claude Code')
    expect(question).not.toHaveTextContent(UNRECORDED)
    expect(question).not.toHaveTextContent('Fontes')
  })

  it('shows a support question in one line with certainty, opening the answer', async () => {
    const { user } = await renderAnswers([buildInstagramAnswer({ questionId: '1.2' })])
    const question = within(findQuestion('1.2'))

    expect(question.getByText('certeza média')).toBeInTheDocument()
    expect(question.getByText('Quem vende anota reunião com aplicativo.')).not.toBeVisible()

    await user.click(question.getByText('Ver a resposta'))

    expect(question.getByText('Quem vende anota reunião com aplicativo.')).toBeVisible()
  })

  it('shows a table, linking only the rows with a source', async () => {
    const figure = await renderVisual({
      kind: InstagramVisualKind.TABLE,
      title: 'Preços',
      note: 'por mês',
      columns: [{ label: 'Marca', width: 120 }],
      rows: [
        { id: 'r1', cells: ['Com fonte'], source: { fact: 'fact1' } },
        { id: 'r2', cells: ['Sem fonte'], source: null },
      ],
    })

    expect(figure.getByRole('columnheader', { name: 'Fonte' })).toBeInTheDocument()
    expect(figure.getAllByRole('link')).toHaveLength(1)
    expect(figure.getByRole('row', { name: /Com fonte/ })).toContainElement(
      figure.getByRole('link'),
    )
    expect(figure.getByText('por mês')).toBeInTheDocument()
  })

  it('leaves the source column out of a table without any source', async () => {
    const figure = await renderVisual({
      kind: InstagramVisualKind.TABLE,
      title: 'Queixas',
      note: null,
      columns: [{ label: 'Queixa', width: null }],
      rows: [{ id: 'r1', cells: ['Preço'], source: null }],
    })

    expect(figure.queryByRole('columnheader', { name: 'Fonte' })).not.toBeInTheDocument()
    expect(figure.getAllByRole('cell')).toHaveLength(1)
  })

  it('shows bars with their sample', async () => {
    const figure = await renderVisual({
      kind: InstagramVisualKind.BARS,
      title: 'Temas',
      note: null,
      sample: '64 posts',
      bars: [{ label: 'Atas', value: 3, display: '3 posts', note: 'só vídeo' }],
    })

    expect(figure.getByRole('listitem')).toHaveTextContent('Atassó vídeo3 posts')
    expect(figure.getByText('Amostra: 64 posts')).toBeInTheDocument()
  })

  it('shows bars with the same label without a repeated key error', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const bar = { label: 'outra conta', value: 1, display: '1 post', note: null }
    const figure = await renderVisual({
      kind: InstagramVisualKind.BARS,
      title: 'Contas',
      note: null,
      sample: '2 posts',
      bars: [bar, bar],
    })

    expect(figure.getAllByRole('listitem')).toHaveLength(2)
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('shows the two sides of a comparison', async () => {
    const figure = await renderVisual({
      kind: InstagramVisualKind.COMPARISON,
      title: 'Brasil e fora',
      note: null,
      sides: [
        { label: 'Brasil', entries: [{ tag: 'humor', title: 'Piada', detail: 'da reunião' }] },
        { label: 'Fora', entries: [{ tag: null, title: 'Tutorial', detail: 'do produto' }] },
      ],
    })

    expect(figure.getByRole('heading', { name: 'Brasil' })).toBeInTheDocument()
    expect(figure.getByText('Tutorial')).toBeInTheDocument()
    expect(figure.getByText('da reunião')).toBeInTheDocument()
  })

  it('shows comparison entries with the same title without a repeated key error', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const entry = { tag: null, title: 'Tutorial', detail: 'do produto' }
    const figure = await renderVisual({
      kind: InstagramVisualKind.COMPARISON,
      title: 'Brasil e fora',
      note: null,
      sides: [
        { label: 'Brasil', entries: [] },
        { label: 'Fora', entries: [entry, entry] },
      ],
    })

    expect(figure.getAllByRole('listitem')).toHaveLength(2)
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('shows quotes with translation, context and link, without author', async () => {
    const figure = await renderVisual({
      kind: InstagramVisualKind.QUOTES,
      title: 'Falas',
      note: null,
      quotes: [
        {
          id: 'q1',
          source: { post: 'post1' },
          text: 'I forget everything',
          translation: 'Esqueço tudo',
          context: 'comentário',
        },
      ],
    })

    expect(figure.getByText('“I forget everything”')).toBeInTheDocument()
    expect(figure.getByText('Tradução: Esqueço tudo')).toBeInTheDocument()
    expect(figure.getByRole('link', { name: 'abrir ↗' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/p/post1/',
    )
  })

  it('shows the saved posts of a videos visual', async () => {
    const figure = await renderVisual({
      kind: InstagramVisualKind.VIDEOS,
      title: 'Vídeos',
      note: null,
      postCodes: ['post1', 'gone'],
    })

    expect(await figure.findAllByRole('button', { expanded: false })).not.toHaveLength(0)
    expect(figure.getByText('post gone')).toBeInTheDocument()
  })

  it.each([
    ['2023 a 2025', '2023 a 2025'],
    ['2026-03-09T14:30:00.000Z', '09/03/2026'],
    ['2026-03-09', '09/03/2026'],
  ])('shows the publication date %s of a source as %s', async (publishedAt, shown) => {
    const { sources } = buildInstagramAnswer()
    const facts = [{ ...sources.facts[0], publishedAt }]
    await renderAnswers([buildInstagramAnswer({ sources: { ...sources, facts } })])

    expect(findQuestion('1.1')).toHaveTextContent(`${shown} · mercado: Brasil`)
  })

  it('links the brand sheets from question 3.1', async () => {
    await renderAnswers([])

    const sheets = within(await screen.findByRole('navigation', { name: 'Fichas das marcas' }))

    expect(findQuestion('3.1')).toContainElement(sheets.getByRole('link', { name: 'tl;dv' }))
    expect(sheets.getByRole('link', { name: 'tl;dv' })).toHaveAttribute(
      'href',
      '/projects/p1/channels/instagram/brands/tl%3Bdv?collection=c1',
    )
    expect(sheets.getByRole('link', { name: 'Otter.ai' })).toHaveAttribute(
      'href',
      '/projects/p1/channels/instagram/brands/otter.ai?collection=c1',
    )
  })

  it('keeps the chosen collection in the brand sheet links', async () => {
    const collections = [
      buildInstagramCollectionSummary(),
      buildInstagramCollectionSummary({ id: 'older', isLatest: false }),
    ]
    mockApi({
      [`GET ${API_ROUTES.instagram.collections('p1')}`]: { body: { collections } },
      [`GET ${API_ROUTES.competitors.list('p1')}`]: competitorsReply,
    })
    renderWithProviders(<QuestionBrandLinks />, {
      initialEntry: '/projects/p1?collection=older',
      routePath: '/projects/:projectId',
    })

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'tl;dv' })).toHaveAttribute(
        'href',
        '/projects/p1/channels/instagram/brands/tl%3Bdv?collection=older',
      ),
    )
  })

  it('shows a paraphrased fact as a paraphrase, without quotation marks', async () => {
    const { sources } = buildInstagramAnswer()
    const [fact] = sources.facts
    const excerpt = 'usuários reclamam do preço'
    const facts = [{ ...fact, excerpt, excerptKind: InstagramExternalExcerptKind.PARAPHRASE }]
    const quote = { id: 'q1', source: { fact: fact.id }, text: excerpt, translation: null }
    const visual: InstagramVisual = {
      kind: InstagramVisualKind.QUOTES,
      title: 'Falas',
      note: null,
      quotes: [{ ...quote, context: 'avaliações' }],
    }
    await renderAnswers([
      buildInstagramAnswer({ visuals: [visual], sources: { ...sources, facts } }),
    ])

    const figure = within(await screen.findByRole('figure', { name: 'Falas' }))

    expect(figure.getByText(`Em outras palavras: ${excerpt}`)).toBeInTheDocument()
    expect(figure.queryByText(`“${excerpt}”`)).not.toBeInTheDocument()
  })

  it('counts two facts of the same page as a single source', async () => {
    const { sources } = buildInstagramAnswer()
    const [fact] = sources.facts
    const facts = [fact, { ...fact, id: 'fact-of-the-same-page' }]
    await renderAnswers([buildInstagramAnswer({ sources: { ...sources, posts: [], facts } })])

    expect(findQuestion('1.1')).toHaveTextContent('citado por uma fonte')
  })

  it('shows a loading notice and no unrecorded mark while the answers do not arrive', async () => {
    renderRoutes(() => new Promise<never>(() => {}))

    expect(await screen.findByText(LOADING)).toBeInTheDocument()
    expect(screen.queryByText(UNRECORDED)).not.toBeInTheDocument()
  })

  it('shows a single error and loads the answers when trying again', async () => {
    let hasFailed = false
    const { user } = renderRoutes(() => {
      if (hasFailed) return { body: { answers: [buildInstagramAnswer()] } }
      hasFailed = true
      return serverError
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar as respostas da pesquisa.',
    )
    expect(screen.queryByText(UNRECORDED)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tentar de novo as respostas' }))

    expect(await screen.findByText('Quem vende anota reunião com aplicativo.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
