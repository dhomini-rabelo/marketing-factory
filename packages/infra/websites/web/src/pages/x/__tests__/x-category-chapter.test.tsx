import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { XMissingReason, type XRound } from '@/api/models/x'
import {
  XCollectionStatus,
  XOpening,
  XPostFormat,
  XSearchStatus,
  XSignalKind,
  XSignalOrigin,
  type XMetrics,
  type XSignal,
} from '@/api/models/x-competitor'
import {
  XCategorySearchKind,
  XContentLanguage,
  type XCategoryDocument,
  type XCategoryPost,
  type XCategoryRequest,
} from '@/api/models/x-round-document'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildIndicator, buildRound } from '@/pages/x/__tests__/x-util-fixtures'

const METRICS: XMetrics = { views: null, likes: 10, replies: 2, reposts: 1, bookmarks: 0 }

function buildSignal(topic: string, position: number): XSignal {
  return {
    id: `${topic}-${position}`,
    kind: XSignalKind.REQUEST,
    topic,
    quote: `${topic} quote ${position}`,
    quotePt: `${topic} frase ${position}`,
    language: 'en',
    date: `2026-12-0${position}`,
    origin: XSignalOrigin.CATEGORY,
    sourceUrl: `https://x.com/someone/status/${position}`,
    brandReplied: null,
  } as XSignal
}

function buildPost(position: number, overrides: Partial<XCategoryPost> = {}): XCategoryPost {
  return {
    url: `https://x.com/i/status/10${position}`,
    publishedAt: '2026-12-01T10:00:00.000Z',
    text: `post text ${position}`,
    textPt: `texto ${position}`,
    textTruncated: false,
    language: 'en',
    theme: `assunto ${position}`,
    opening: XOpening.QUESTION,
    format: XPostFormat.TEXT,
    metrics: METRICS,
    metricsApproximate: false,
    ...overrides,
  }
}

function buildRequest(overrides: Partial<XCategoryRequest> = {}): XCategoryRequest {
  return {
    url: 'https://x.com/i/status/200',
    publishedAt: '2026-12-10T10:00:00.000Z',
    text: 'alguém recomenda um app de ata?',
    textPt: null,
    language: 'pt',
    need: 'Ata automática em português',
    metrics: METRICS,
    metricsApproximate: false,
    ...overrides,
  }
}

function buildCategory(overrides: Partial<XCategoryDocument> = {}): XCategoryDocument {
  return {
    collectedAt: '2026-12-20T10:00:00.000Z',
    status: XCollectionStatus.COMPLETE,
    searches: [
      {
        query: 'meeting notes app',
        kind: XCategorySearchKind.PROBLEM,
        language: XContentLanguage.EN,
        status: XSearchStatus.DONE,
        resultsRead: 40,
        valid: 3,
      },
    ],
    signals: [],
    posts: [],
    terms: [],
    requests: [],
    limits: { postsSeen: 40, notes: null, missing: [] },
    ...overrides,
  }
}

async function renderCategory(
  category: XCategoryDocument | null,
  overrides: Partial<XRound> = {},
) {
  const indicators = buildIndicators({
    indicators: [buildIndicator({ key: 'category/signals/topic/notes/count', value: 3 })],
  })
  renderXRounds([buildRound({ category, ...overrides })], { indicators })

  return within(await screen.findByRole('region', { name: 'Categoria' }))
}

describe('X category chapter', () => {
  it('shows the five topics with most signals and reveals the others on request', async () => {
    const topics = ['notes', 'price', 'language', 'privacy', 'export', 'offline', 'search']
    const signals = topics.flatMap((topic, position) =>
      Array.from({ length: position === 0 ? 3 : position < 5 ? 2 : 1 }, (_, index) =>
        buildSignal(topic, index + 1),
      ),
    )
    const chapter = await renderCategory(buildCategory({ signals }))

    const row = chapter.getByText('“notes frase 3”').closest('summary')
    expect(row).toHaveTextContent('Assunto: notesSinais: 3Frase: “notes frase 3”')
    expect(chapter.queryByText('search', { selector: 'span' })).not.toBeInTheDocument()

    await userEvent.click(chapter.getByRole('button', { name: 'ver os outros 2' }))

    expect(chapter.getByText('search', { selector: 'span' })).toBeInTheDocument()
    const phrases = chapter.getByRole('list', { name: 'Frases: notes', hidden: true })
    expect(within(phrases).getAllByRole('listitem', { hidden: true })).toHaveLength(3)
  })

  it('lists the searches made and says the pains were not found', async () => {
    const chapter = await renderCategory(buildCategory())

    expect(chapter.getByRole('list', { name: 'Buscas feitas', hidden: true })).toHaveTextContent(
      'meeting notes app · Inglês · lidos: 40 · válidos: 3 · concluída',
    )
    expect(
      chapter.getByText('Nada encontrado. Termos: meeting notes app. Resultados lidos: 40'),
    ).toBeInTheDocument()
    expect(chapter.getByText('Procuramos e não achamos posts sobre o problema.')).toBeInTheDocument()
    expect(chapter.getByText('Procuramos e não achamos pedidos de indicação.')).toBeInTheDocument()
  })

  it('separates the words by language and opens each term in its quotes', async () => {
    const chapter = await renderCategory(
      buildCategory({
        posts: [buildPost(1, { textTruncated: true })],
        requests: [buildRequest()],
        terms: [
          {
            term: 'ata de reunião',
            language: XContentLanguage.PT,
            quoteUrls: ['https://x.com/i/status/200'],
          },
          {
            term: 'note taker',
            language: XContentLanguage.EN,
            quoteUrls: ['https://x.com/i/status/101', 'https://x.com/i/status/999'],
          },
        ],
      }),
    )

    const portuguese = within(chapter.getByRole('region', { name: 'Em português' }))
    expect(portuguese.getByText('ata de reunião')).toBeInTheDocument()
    expect(portuguese.getByText('alguém recomenda um app de ata?')).toBeInTheDocument()

    const english = within(chapter.getByRole('region', { name: 'Em inglês' }))
    const quotes = english.getByRole('list', { name: 'Frases com note taker', hidden: true })
    expect(within(quotes).getAllByRole('listitem', { hidden: true })).toHaveLength(2)
    expect(quotes).toHaveTextContent('post text 1texto 1texto cortado')
    expect(
      within(quotes).getAllByRole('link', { name: 'Abrir no X', hidden: true })[1],
    ).toHaveAttribute('href', 'https://x.com/i/status/999')
  })

  it('marks approximate numbers and cut text, most interactions first', async () => {
    const chapter = await renderCategory(
      buildCategory({
        posts: [
          buildPost(1),
          buildPost(2, {
            textTruncated: true,
            metricsApproximate: true,
            metrics: { ...METRICS, likes: 1200 },
          }),
        ],
      }),
    )

    const [first, second] = chapter.getAllByText(/^assunto \d$/).map((item) =>
      item.closest('details'),
    )
    expect(first).toHaveTextContent('assunto 2')
    expect(first).toHaveTextContent('Abertura: PerguntaFormato: TextoCurtidas: ≈ 1,2 mil')
    expect(first).toHaveTextContent('texto cortado')
    expect(second).toHaveTextContent('Curtidas: 10')
    expect(second).not.toHaveTextContent('≈')
    expect(second).not.toHaveTextContent('texto cortado')
  })

  it('shows one card per request, newest first, without any author', async () => {
    const chapter = await renderCategory(
      buildCategory({
        requests: [
          buildRequest({ url: 'https://x.com/i/status/201', need: 'Antigo', publishedAt: '2026-11-01' }),
          buildRequest({
            metricsApproximate: true,
            author: 'fulana_de_tal',
          } as Partial<XCategoryRequest>),
        ],
      }),
    )

    const cards = within(chapter.getByRole('list', { name: 'Pedidos de indicação' })).getAllByRole(
      'listitem',
    )
    expect(cards[0]).toHaveTextContent('Ata automática em português')
    expect(cards[0]).toHaveTextContent('≈ 10')
    expect(cards[1]).toHaveTextContent('Antigo')
    expect(cards[1]).toHaveTextContent('mais de 30 dias antes da leitura')
    expect(document.body).not.toHaveTextContent('fulana_de_tal')
  })

  it('says it was not read yet and lists the four blocks to come', async () => {
    const chapter = await renderCategory(null, {
      missing: {
        competitors: [],
        creators: null,
        category: XMissingReason.NOT_SAVED,
        synthesis: null,
      },
    })

    expect(
      chapter.getByText(
        'Ainda não lido. Vai mostrar as dores por assunto, as palavras do público, os posts que mais renderam e quem pede indicação.',
      ),
    ).toBeInTheDocument()
    expect(chapter.getByText('Categoria: ainda não lida.')).toBeInTheDocument()
  })
})
