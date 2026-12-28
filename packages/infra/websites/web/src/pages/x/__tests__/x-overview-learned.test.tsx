import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  XEvidenceKind,
  type XConclusion,
  XCertainty,
  XConclusionChapter,
  type XSynthesisDocument,
} from '@/api/models/x-round-document'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildCompetitor, buildRound, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'

const QUOTE_URL = 'https://x.com/pessoa/status/77'

function buildConclusion(title: string): XConclusion {
  return {
    title,
    support: `Apoio de ${title}`,
    chapter: XConclusionChapter.POSTS,
    certainty: XCertainty.MEDIUM,
    certaintyReason: 'Amostra pequena',
    limit: `Limite de ${title}`,
    evidence: [{ kind: XEvidenceKind.POST, url: 'https://x.com/conta/status/1' }],
  }
}

function buildSummaryItem(claim: string) {
  return {
    claim,
    evidenceUrls: ['https://x.com/conta/status/1'],
    useForUs: 'Pauta do Cally',
  }
}

async function renderSynthesis(
  overrides: Partial<XSynthesisDocument> | null,
  competitor = buildCompetitor(),
) {
  const synthesis = overrides && buildSynthesis(overrides)
  renderXRounds([buildRound({ synthesis, competitors: [competitor] })])

  return screen.findByRole('region', { name: 'Conclusões' })
}

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

function getSummaryChapter() {
  const chapter = screen.getAllByRole('region', { name: 'Resumo' })[0]!
  expect(chapter).toHaveAttribute('id', 'x-visao-geral')
  return chapter
}

describe('X overview: conclusions', () => {
  it('shows six numbered conclusions and keeps the others one click away', async () => {
    const titles = ['Abertura', 'A', 'B', 'C', 'D', 'E', 'F', 'G']
    const section = await renderSynthesis({ conclusions: titles.map(buildConclusion) })

    expect(within(section).getAllByRole('article')).toHaveLength(6)
    const card = within(section).getByRole('article', { name: 'A' })
    expect(card).toHaveTextContent('1')
    expect(card).toHaveTextContent('Apoio de A')
    expect(card).toHaveTextContent('Certeza média. Amostra pequena')
    expect(card).toHaveTextContent('Limite: Limite de A')

    await userEvent.click(within(section).getByRole('button', { name: 'ver mais 1' }))

    expect(within(section).getAllByRole('article')).toHaveLength(7)
  })

  it('does not repeat the conclusion that already answers at the top of the chapter', async () => {
    const section = await renderSynthesis({ conclusions: ['A', 'B'].map(buildConclusion) })
    const overview = getSummaryChapter()

    expect(within(overview).getAllByText('A')).toHaveLength(1)
    expect(within(overview).getAllByText('Apoio de A')).toHaveLength(1)
    expect(within(section).queryByRole('article', { name: 'A' })).not.toBeInTheDocument()
    expect(within(section).getByRole('article', { name: 'B' })).toBeInTheDocument()
  })

  it('opens the proofs of a conclusion and goes to its chapter', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const section = await renderSynthesis({ conclusions: ['A', 'B'].map(buildConclusion) })

    await userEvent.click(within(section).getByRole('button', { name: '1 prova' }))
    await userEvent.click(within(section).getByRole('button', { name: 'ver em O que publicam' }))

    expect(within(section).getByRole('list', { name: 'Provas' })).toBeVisible()
    expect(scrollIntoView).toHaveBeenCalled()
  })

  it('keeps the proofs and the way to the chapter when there is a single conclusion', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const section = await renderSynthesis({ conclusions: [buildConclusion('A')] })
    const overview = getSummaryChapter()

    expect(within(section).queryByRole('article')).not.toBeInTheDocument()
    expect(section).toHaveTextContent('A única conclusão da síntese está no alto do capítulo.')
    await userEvent.click(within(overview).getByRole('button', { name: 'Ver 1 prova' }))
    await userEvent.click(within(overview).getByRole('button', { name: 'ver em O que publicam' }))

    expect(within(overview).getByRole('list', { name: 'Provas' })).toBeVisible()
    expect(scrollIntoView).toHaveBeenCalled()
  })

  it('says each claim of a company once, with its proofs, while there is no synthesis', async () => {
    const summary = ['Frase um', 'Frase dois'].map(buildSummaryItem)
    const section = await renderSynthesis(null, buildCompetitor({ summary }))
    const overview = getSummaryChapter()

    expect(within(overview).getAllByText('Frase um')).toHaveLength(1)
    await userEvent.click(within(overview).getByText('Ver os posts e as frases'))
    expect(within(overview).getByRole('list', { name: 'Provas' })).toBeVisible()
    expect(within(section).getAllByRole('article')).toHaveLength(1)
    expect(within(section).getByRole('article', { name: 'Frase dois' })).toHaveTextContent('tl;dv')
    expect(within(section).queryByText('Pauta do Cally')).not.toBeInTheDocument()
    expect(section).toHaveTextContent('A conclusão do mercado entra com a síntese.')
  })

  it('points to the top of the chapter when the only claims are already there', async () => {
    const summary = [buildSummaryItem('Frase um')]
    const section = await renderSynthesis(null, buildCompetitor({ summary }))

    expect(within(section).queryByRole('article')).not.toBeInTheDocument()
    expect(section).toHaveTextContent('As leituras de cada empresa estão no alto do capítulo.')
  })

  it('says the public quotes come with the synthesis', async () => {
    await renderSynthesis(null)

    const quotes = screen.getByRole('region', { name: 'O público em três frases' })
    expect(quotes).toHaveTextContent('As três frases entram com a síntese.')
  })

  it('shows the quoted mention and says when a quote is not among the saved ones', async () => {
    const competitor = buildCompetitor({
      mentions: [
        {
          url: QUOTE_URL,
          text: 'Frase do público',
          language: 'pt',
          translation: null,
          publishedAt: '2026-12-01T12:00:00.000Z',
          author: { handle: 'pessoa', name: 'Pessoa', followers: null },
          metrics: { likes: null, replies: null, reposts: null, quotes: null, views: null, bookmarks: null },
          rivals: [],
          speaker: null,
          brandResponse: null,
          switch: null,
        },
      ],
    } as unknown as Parameters<typeof buildCompetitor>[0])

    await renderSynthesis({ publicQuotes: [QUOTE_URL, 'https://x.com/outra/status/99'] }, competitor)

    const quotes = screen.getByRole('region', { name: 'O público em três frases' })
    expect(within(quotes).getByRole('list', { name: 'Frases do público' })).toHaveTextContent(
      'Frase do público',
    )
    expect(quotes).toHaveTextContent('não está nas menções gravadas')
  })
})
