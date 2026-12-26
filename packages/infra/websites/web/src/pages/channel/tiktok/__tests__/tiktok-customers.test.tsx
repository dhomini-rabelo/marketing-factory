import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokCertainty,
  TiktokCustomerPointKind,
  TiktokEvidenceMarket,
  TiktokExpressionAuthor,
  TiktokMarket,
  type TiktokCustomerPoint,
  type TiktokCustomersStudy,
} from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokRoundData,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { CustomersSection } from '@/pages/channel/tiktok/components/chapters/customers/customers-section'

function makeQuote(product: string, statement = `quote about ${product}`) {
  return { ...makeTiktokWebEvidence({ statement, publishedAt: '2026-03-05' }), product }
}

function makePoint(overrides: Partial<TiktokCustomerPoint> = {}): TiktokCustomerPoint {
  return {
    kind: TiktokCustomerPointKind.DESIRE,
    market: TiktokMarket.BRAZIL,
    summary: 'notes without typing',
    brandsSeen: 6,
    quotes: [makeQuote('Otter')],
    ...overrides,
  }
}

function renderCustomers(customers: Partial<TiktokCustomersStudy> = {}, brands = ['Otter.ai', 'Fathom', 'Tactiq']) {
  const { competitors } = makeTiktokRoundData()
  const [sheet] = competitors.sheets

  return renderTiktokRound(<CustomersSection />, {
    data: {
      competitors: { ...competitors, sheets: brands.map((name) => ({ ...sheet, name })) },
      customers: { opening: null, points: [], vocabulary: [], blockers: [], ...customers },
    },
  })
}

const getPart = (id: string) => document.getElementById(id) as HTMLElement

const getColumn = (id: string, heading: string) =>
  within(getPart(id)).getByRole('heading', { name: heading }).parentElement as HTMLElement

describe('customers chapter', () => {
  it('puts each point in its kind and market with the brands counted from the quotes', async () => {
    renderCustomers({
      points: [
        makePoint({ quotes: [makeQuote('Otter', 'it saves my afternoon'), makeQuote('Fathom'), makeQuote('Fathom')] }),
        makePoint({
          kind: TiktokCustomerPointKind.COMPLAINT,
          market: TiktokMarket.ABROAD,
          summary: 'the bot joins uninvited',
          quotes: [makeQuote('Elsewhere')],
        }),
      ],
    })

    const desires = getColumn('clientes-desejos', 'Brasil')
    expect(desires).toHaveTextContent('notes without typing · frases de 2 das 3 marcas')
    expect(getColumn('clientes-queixas', 'Exterior')).toHaveTextContent(
      'the bot joins uninvited · frases só de produto fora das 3 marcas',
    )

    await userEvent.click(within(desires).getByText('notes without typing'))

    const quote = within(desires).getByText('it saves my afternoon')
    expect(quote).toBeVisible()
    expect(desires).toHaveTextContent('Otter')
    expect(desires).toHaveTextContent('publicado em 05/03/2026')
    expect(within(desires).getAllByRole('link')[0]).toHaveAttribute('href', expect.stringContaining('https://'))
  })

  it('counts brands for a reason to switch only when one of them is quoted', () => {
    const kind = TiktokCustomerPointKind.SWITCH_REASON
    renderCustomers({
      points: [
        makePoint({ kind, summary: 'price went up' }),
        makePoint({ kind, market: TiktokMarket.ABROAD, summary: 'left for another', quotes: [makeQuote('Elsewhere')] }),
        makePoint({ summary: 'no words kept', quotes: [] }),
      ],
    })

    expect(getColumn('clientes-trocas', 'Brasil')).toHaveTextContent(
      /price went up · fonte: source of page-\S+ · frases de 1 das 3 marcas/,
    )
    expect(getColumn('clientes-trocas', 'Exterior')).not.toHaveTextContent('marcas')
    expect(getColumn('clientes-desejos', 'Brasil')).toHaveTextContent('no words kept · sem frase gravada')
  })

  it('names the source of each reason to switch, telling when the country is not stated', () => {
    const quote = {
      ...makeQuote('Elsewhere'),
      sourceName: 'G2 Learn',
      market: TiktokEvidenceMarket.UNSTATED,
    }
    renderCustomers({
      points: [
        makePoint({
          kind: TiktokCustomerPointKind.SWITCH_REASON,
          market: TiktokMarket.ABROAD,
          summary: 'poor output: 30%',
          quotes: [quote, quote],
        }),
      ],
    })

    expect(getColumn('clientes-trocas', 'Exterior')).toHaveTextContent(
      'poor output: 30% · fonte: G2 Learn, país não informado',
    )
  })

  it('leaves the brand count out when the round has no competitor sheet', () => {
    renderCustomers({ points: [makePoint()] }, [])

    expect(getColumn('clientes-desejos', 'Brasil')).not.toHaveTextContent('marcas')
  })

  it('says there is no Brazilian quote without borrowing the foreign one', () => {
    renderCustomers({
      points: [makePoint({ market: TiktokMarket.ABROAD, summary: 'only said abroad' })],
      vocabulary: [
        {
          expression: 'note taker',
          market: TiktokMarket.ABROAD,
          usedBy: TiktokExpressionAuthor.CUSTOMER,
          reveals: 'the tool is seen as a person',
          evidence: makeTiktokWebEvidence({ market: TiktokEvidenceMarket.ABROAD }),
        },
      ],
    })

    for (const id of ['clientes-desejos', 'clientes-queixas', 'clientes-trocas', 'clientes-palavras']) {
      const brazil = getColumn(id, 'Brasil')
      expect(brazil).toHaveTextContent('sem frase brasileira achada')
      expect(brazil).not.toHaveTextContent('only said abroad')
      expect(brazil).not.toHaveTextContent('note taker')
    }
    expect(getColumn('clientes-queixas', 'Exterior')).toHaveTextContent('não achado nas páginas abertas')
  })

  it('shows each expression with who uses it, what it reveals and the link, 5 at first', async () => {
    const vocabulary = Array.from({ length: 10 }, (_, index) => ({
      expression: `term ${index + 1}`,
      market: TiktokMarket.BRAZIL,
      usedBy: TiktokExpressionAuthor.PRESS_AND_BRANDS,
      reveals: `meaning ${index + 1}`,
      evidence: makeTiktokWebEvidence({ statement: index === 0 ? '"term 1"' : `a review about term ${index + 1}` }),
    }))
    renderCustomers({ vocabulary })

    const words = getColumn('clientes-palavras', 'Brasil')
    const [first, second] = within(words).getAllByRole('listitem')
    expect(first).toHaveTextContent('imprensa e marcasRevela: meaning 1')
    expect(first.textContent?.match(/term 1/g)).toHaveLength(1)
    expect(second).toHaveTextContent('“term 2”')
    expect(within(second).getByRole('link')).toBeInTheDocument()
    expect(words).not.toHaveTextContent('term 6')

    await userEvent.click(within(words).getByRole('button', { name: 'ver mais 5' }))

    expect(words).toHaveTextContent('term 10')
  })

  it('lists what also blocks adoption apart from customer quotes, Brazil apart from abroad', () => {
    renderCustomers({
      blockers: [
        makeTiktokWebEvidence({
          statement: 'IT forbids recording bots',
          sourceName: 'security blog',
          market: TiktokEvidenceMarket.ABROAD,
        }),
        makeTiktokWebEvidence({ statement: 'consent is required by law', market: TiktokEvidenceMarket.BRAZIL }),
        makeTiktokWebEvidence({ statement: 'nobody said where', market: TiktokEvidenceMarket.UNSTATED }),
      ],
    })

    const brazil = getColumn('clientes-trocas', 'Trava a adoção no Brasil (não é frase de cliente)')
    const elsewhere = getColumn(
      'clientes-trocas',
      'Trava a adoção no exterior ou país não informado (não é frase de cliente)',
    )
    expect(brazil).toHaveTextContent('consent is required by law')
    expect(brazil).not.toHaveTextContent('IT forbids recording bots')
    expect(elsewhere).toHaveTextContent('IT forbids recording bots · security blog')
    expect(elsewhere).toHaveTextContent('nobody said where')
    expect(elsewhere).not.toHaveTextContent('consent is required by law')
  })

  it('keeps the question, where it was searched and every part when nothing was found', () => {
    renderCustomers({
      opening: {
        question: 'what do they complain about?',
        answers: { brazil: 'não achado nas páginas abertas', abroad: 'bots' },
        certainty: TiktokCertainty.LOW,
        certaintyReason: 'one page',
        unknowns: [{ item: 'Brazilian reviews', searchedIn: 'app stores' }],
      },
    })

    expect(screen.getByText('what do they complain about?')).toBeInTheDocument()
    expect(screen.getByText(/app stores/)).toBeInTheDocument()
    for (const label of ['O que querem', 'Do que reclamam', 'Por que trocam', 'Palavras']) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
    expect(screen.queryByText(/G2/)).not.toBeInTheDocument()
  })
})
