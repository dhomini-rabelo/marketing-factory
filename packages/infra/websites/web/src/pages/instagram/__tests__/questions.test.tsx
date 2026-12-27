import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  InstagramExternalExcerptKind,
  InstagramExternalMarket,
  type InstagramExternalFact,
  type InstagramExternalPage,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { Questions } from '@/pages/instagram/components/questions/questions'
import {
  buildInstagramCollectionSummary,
  buildInstagramComparisons,
  buildInstagramCreators,
  buildInstagramExternalPage,
  buildInstagramExternalPages,
  buildInstagramLibrary,
} from '@/pages/instagram/utils/__tests__/instagram-factory'
import { RESEARCH_CHAPTERS } from '@/pages/instagram/utils/research-questions'

const MARKS = 'ainda sem resposta no appetapa 2 · Claude Code'
const EMPTY_NOTICE = 'Nenhuma página de fora gravada nesta coleta.'
const NO_CREATORS = 'Nenhum criador gravado nesta coleta.'
const ERROR_NOTICE = 'Não foi possível carregar as páginas de fora das perguntas.'

const QUESTION_IDS_BY_CHAPTER = {
  Mercado: ['1.1', '1.2', '1.3', '1.4'],
  Clientes: ['2.1', '2.2', '2.3', '2.4'],
  Concorrentes: ['3.1', '3.2', '3.4', '3.5'],
  Canal: ['4.1', '4.2', '4.3', '4.4'],
  Conteúdo: ['5.1', '5.2', '5.3', '5.4', '5.5'],
  Criadores: ['6.1', '6.3', '6.4'],
  Oportunidades: ['7.1', '7.2', '7.3'],
}

const collectionsRoute = `GET ${API_ROUTES.instagram.collections('p1')}`
const pagesRoute = `GET ${API_ROUTES.instagram.externalPages('p1', 'c1')}`

const creatorsRoute = `GET ${API_ROUTES.instagram.creators('p1', 'c1')}`

const libraryRoute = `GET ${API_ROUTES.instagram.library('p1', 'c1')}`
const answersRoute = `GET ${API_ROUTES.instagram.answers('p1', 'c1')}`
const comparisonsRoute = `GET ${API_ROUTES.instagram.comparisons('p1', 'c1')}`

const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }

function buildFact(overrides: Partial<InstagramExternalFact> = {}): InstagramExternalFact {
  return { ...buildInstagramExternalPage().facts[0], ...overrides }
}

function buildPagesReply(pages: InstagramExternalPage[]) {
  return { body: buildInstagramExternalPages({ pages }) }
}

function renderQuestions(pages: InstagramExternalPage[] = []) {
  return renderWithRoute(buildPagesReply(pages))
}

function renderWithRoute(pagesReply: Parameters<typeof mockApi>[0][string]) {
  mockApi({
    [collectionsRoute]: { body: { collections: [buildInstagramCollectionSummary()] } },
    [pagesRoute]: pagesReply,
    [creatorsRoute]: { body: buildInstagramCreators({ creators: [] }) },
    [libraryRoute]: { body: buildInstagramLibrary() },
    [answersRoute]: { body: { answers: [] } },
    [comparisonsRoute]: { body: buildInstagramComparisons() },
  })

  return renderWithProviders(<Questions />, {
    initialEntry: '/projects/p1',
    routePath: '/projects/:projectId',
  })
}

function readTextWithoutAccount(item: HTMLElement): string | null {
  const copy = item.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-label^="Conta do app"]').forEach((block) => block.remove())

  return copy.textContent
}

function findQuestion(id: string): HTMLElement {
  const item = screen.getByText(id, { selector: 'span' }).closest('li')
  if (!item) throw new Error(`question ${id} not found`)
  return item
}

const study = buildInstagramExternalPage({
  url: 'https://example.com/study',
  publisher: 'Example Research',
  facts: [
    buildFact({ publishedAt: '2026-06-03' }),
    buildFact({
      id: 'F-02',
      statement: 'Short videos keep attention',
      excerpt: 'viewers stay longer on short videos',
      excerptKind: InstagramExternalExcerptKind.PARAPHRASE,
      figure: null,
      sample: null,
      publishedAt: null,
      market: InstagramExternalMarket.BRAZIL,
    }),
    buildFact({ id: 'F-03', statement: 'Only another question', questionIds: ['7.1'] }),
  ],
})

const news = buildInstagramExternalPage({
  url: 'https://example.com/news',
  publisher: 'Example News',
  facts: [buildFact({ id: 'F-04', statement: 'News fact' })],
  notMeasured: {},
})

const unopened = buildInstagramExternalPage({
  url: 'https://example.com/closed',
  publisher: null,
  unavailableReason: 'asks to sign in',
  facts: [],
  notMeasured: {},
})

const withoutFacts = buildInstagramExternalPage({
  url: 'https://example.com/nothing',
  publisher: null,
  facts: [],
  notMeasured: {},
})

describe('Questions', () => {
  it('lists the 27 questions in seven chapters', async () => {
    renderQuestions()
    await screen.findByText(EMPTY_NOTICE)

    const chapters = screen.getAllByRole('region')
    const idsByChapter = Object.fromEntries(
      chapters.map((chapter) => [
        chapter.getAttribute('aria-label'),
        within(chapter)
          .getAllByRole('listitem')
          .map((item) => item.textContent?.slice(0, 3))
          .sort(),
      ]),
    )

    expect(chapters).toHaveLength(7)
    expect(screen.getAllByRole('listitem')).toHaveLength(27)
    expect(idsByChapter).toEqual(QUESTION_IDS_BY_CHAPTER)
  })

  it('shows each question with no answer, only with the step that answers it', async () => {
    renderQuestions()
    await screen.findByText(EMPTY_NOTICE)
    await waitFor(() => expect(screen.getAllByText(NO_CREATORS)).toHaveLength(2))

    const expectedTexts = RESEARCH_CHAPTERS.flatMap((chapter) => chapter.questions).map(
      ({ id, question }) =>
        `${id}${question}${MARKS}${['6.1', '6.4'].includes(id) ? NO_CREATORS : ''}`,
    )

    const shownTexts = screen.getAllByRole('listitem').map(readTextWithoutAccount)

    expect(screen.getAllByText('ainda sem resposta no app')).toHaveLength(27)
    expect(shownTexts.sort()).toEqual(expectedTexts.sort())
  })
})

describe('Questions external pages', () => {
  it('keeps the pages of a question collapsed, counting pages and not facts', async () => {
    const { user } = renderQuestions([study, news])

    const summary = await screen.findByText('Páginas lidas para esta pergunta (2)')

    expect(within(findQuestion('3.1')).getByText('News fact')).not.toBeVisible()

    await user.click(summary)

    expect(within(findQuestion('3.1')).getByText('News fact')).toBeVisible()
  })

  it('shows the facts of the question with excerpt, publisher, date, market and link', async () => {
    renderQuestions([study, news])
    await screen.findByText('Páginas lidas para esta pergunta (2)')

    const question = findQuestion('3.1')

    expect(question).toHaveTextContent('Reels reach more people than photos')
    expect(question).toHaveTextContent('2xamostra: 1,000 accounts')
    expect(question).toHaveTextContent('“Reels had twice the reach of photos”')
    expect(question).toHaveTextContent('03/06/2026 · mercado: não medido: the page does not say')
    expect(question).toHaveTextContent('Em outras palavras: viewers stay longer on short videos')
    expect(question).toHaveTextContent('sem data · mercado: Brasil')
    expect(question).not.toHaveTextContent('Only another question')
    expect(question).toHaveTextContent('ainda sem resposta no app')
    expect(
      within(question).getByRole('link', { name: 'Example Research ↗', hidden: true }),
    ).toHaveAttribute('href', 'https://example.com/study')
  })

  it('gives each question only its own pages and nothing to a question without pages', async () => {
    renderQuestions([study, news])
    await screen.findByText('Páginas lidas para esta pergunta (2)')

    expect(findQuestion('7.1')).toHaveTextContent('Páginas lidas para esta pergunta (1)')
    expect(findQuestion('7.1')).toHaveTextContent('Only another question')
    expect(findQuestion('1.1')).not.toHaveTextContent('Páginas lidas')
    expect(screen.queryByText(EMPTY_NOTICE)).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('says once how many pages without facts are in no question', async () => {
    renderQuestions([study, withoutFacts, unopened])

    expect(
      await screen.findByText(
        '1 página de fora foi gravada sem nenhum fato e não aparece em nenhuma pergunta.',
      ),
    ).toBeInTheDocument()
  })

  it('says once how many pages the site did not open, listing them collapsed', async () => {
    const { user } = renderQuestions([study, unopened])

    const summary = await screen.findByText('O site não abriu para leitura 1 página de fora.')
    const link = screen.getByRole('link', { name: 'https://example.com/closed ↗', hidden: true })

    expect(link).not.toBeVisible()

    await user.click(summary)

    expect(link).toBeVisible()
    expect(link).toHaveAttribute('href', 'https://example.com/closed')
    expect(link.closest('li')).toHaveTextContent('publicador não informado')
    expect(screen.queryByText(EMPTY_NOTICE)).not.toBeInTheDocument()
  })

  it('says once that no page was saved, giving no question a list', async () => {
    renderQuestions()

    expect(await screen.findAllByText(EMPTY_NOTICE)).toHaveLength(1)
    expect(screen.queryByText(/Páginas lidas/)).not.toBeInTheDocument()
  })

  it('says once that no saved page is linked to a question', async () => {
    renderQuestions([unopened])

    expect(
      await screen.findByText('Nenhuma página de fora desta coleta está ligada a uma pergunta.'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Páginas lidas/)).not.toBeInTheDocument()
  })

  it('shows a single loading notice while the pages do not arrive', async () => {
    renderWithRoute(() => new Promise<never>(() => {}))

    expect(
      await screen.findAllByText('Carregando as páginas de fora lidas para as perguntas...'),
    ).toHaveLength(1)
    expect(screen.getAllByRole('listitem')).toHaveLength(27)
  })

  it('shows a single error and loads the pages when trying again', async () => {
    let hasFailed = false
    const { user } = renderWithRoute(() => {
      if (hasFailed) return buildPagesReply([study])
      hasFailed = true
      return serverError
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_NOTICE)
    expect(screen.getAllByRole('listitem')).toHaveLength(27)

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findAllByText('Páginas lidas para esta pergunta (1)')).toHaveLength(2)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
