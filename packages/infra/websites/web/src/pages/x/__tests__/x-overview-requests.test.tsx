import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  XCollectionStatus,
  XSearchStatus,
  XSignalKind,
  XSignalOrigin,
  type XSignal,
} from '@/api/models/x-competitor'
import {
  XCategorySearchKind,
  XContentLanguage,
  type XCategoryDocument,
} from '@/api/models/x-round-document'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildIndicator, buildRound } from '@/pages/x/__tests__/x-util-fixtures'

const TITLE = 'O que se pede sem citar marca'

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

function buildTopicSignals(topic: string, total: number): XSignal[] {
  return Array.from({ length: total }, (_, position) => buildSignal(topic, position + 1))
}

async function renderSection(category: XCategoryDocument | null) {
  const indicators = buildIndicators({
    indicators: [buildIndicator({ key: 'category/signals/topic/notes/count', value: 3 })],
  })
  renderXRounds([buildRound({ category })], { indicators })

  return within(await screen.findByRole('region', { name: TITLE }))
}

describe('X overview requests without a brand', () => {
  it('shows the five topics with most signals and reveals the others on request', async () => {
    const topics = ['notes', 'price', 'language', 'privacy', 'export', 'offline', 'search']
    const signals = topics.flatMap((topic, position) =>
      buildTopicSignals(topic, position === 0 ? 3 : position < 5 ? 2 : 1),
    )
    const section = await renderSection(buildCategory({ signals }))

    const row = section.getByText('“notes frase 3”').closest('summary')
    expect(row).toHaveTextContent('Assunto: notesSinais: 3Frase: “notes frase 3”')
    expect(await section.findByText('3', { selector: '[data-indicator]' })).toBeInTheDocument()
    expect(section.queryByText('search', { selector: 'span' })).not.toBeInTheDocument()

    await userEvent.click(section.getByRole('button', { name: 'ver os outros 2' }))

    expect(section.getByText('search', { selector: 'span' })).toBeInTheDocument()
    const phrases = section.getByRole('list', { name: 'Frases: notes', hidden: true })
    expect(within(phrases).getAllByRole('listitem', { hidden: true })).toHaveLength(3)
  })

  it('lists the searches made with language, counts and situation', async () => {
    const section = await renderSection(buildCategory())

    const searches = section.getByRole('list', { name: 'Buscas feitas', hidden: true })
    expect(searches).toHaveTextContent(
      'meeting notes app · Inglês · lidos: 40 · válidos: 3 · concluída',
    )
    expect(
      section.getByText('Nada encontrado. Termos: meeting notes app. Resultados lidos: 40'),
    ).toBeInTheDocument()
  })

  it('says the category was not collected yet', async () => {
    const section = await renderSection(null)

    expect(section.getByText('Ainda não coletado')).toBeInTheDocument()
  })
})
