import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TiktokQueryStatus, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { SummarySection } from '@/pages/channel/tiktok/components/chapters/summary/summary-section'

function makeData(overrides: Partial<TiktokRoundData> = {}): Partial<TiktokRoundData> {
  const data = makeTiktokRoundData()
  const [conclusion] = data.summary.conclusions

  return {
    summary: {
      opening: null,
      conclusions: [{ ...conclusion, text: 'people forget the next step' }],
      explanation: 'only one conclusion holds',
    },
    ...overrides,
  }
}

describe('summary chapter', () => {
  it('lists each conclusion with market and certainty and opens its evidences', async () => {
    const data = makeData()
    const statement = data.summary?.conclusions[0].evidences[0].origin === 'web' && data.summary.conclusions[0].evidences[0].statement
    renderTiktokRound(<SummarySection />, { data })

    const conclusion = screen.getByText('people forget the next step').closest('li') as HTMLElement
    expect(conclusion).toHaveTextContent('Brasil')
    expect(conclusion).toHaveTextContent('certeza média')
    expect(within(conclusion).getByRole('button', { name: 'Mercado' })).toBeInTheDocument()
    expect(screen.queryByText(statement as string)).not.toBeInTheDocument()

    await userEvent.click(within(conclusion).getByRole('button', { name: /2 evidências/ }))

    expect(screen.getByText(statement as string)).toBeInTheDocument()
    expect(screen.getByText('only one conclusion holds')).toBeInTheDocument()
  })

  it('keeps the chapter and explains when there is no conclusion', () => {
    renderTiktokRound(<SummarySection />, {
      data: { summary: { opening: null, conclusions: [], explanation: 'not enough evidence' } },
    })

    expect(screen.getByText('não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('not enough evidence')).toBeInTheDocument()
  })

  it('tells how much was read on the web and why the rest was not', () => {
    const { web } = makeTiktokRoundData()
    const notSearched = [
      { item: 'forums', reason: 'limite atingido' },
      { item: 'review page', reason: 'o site bloqueou' },
      { item: 'price page', reason: 'não achado nas páginas abertas' },
    ]
    renderTiktokRound(<SummarySection />, { data: makeData({ web: { ...web, notSearched } }) })

    const reading = screen.getByRole('region', { name: 'O que foi lido na web' })
    expect(reading).toHaveTextContent('4 páginas lidas e 1 busca na web')
    expect(reading).toHaveTextContent('forums: não pesquisado: limite atingido')
    expect(reading).toHaveTextContent('review page: o site bloqueou')
    expect(reading).toHaveTextContent('price page: não achado nas páginas abertas')
    expect(reading).not.toHaveTextContent('não coletado:')
  })

  it('does not say nothing was left out when no page was read', () => {
    const { web } = makeTiktokRoundData()
    renderTiktokRound(<SummarySection />, { data: makeData({ web: { ...web, pages: [], notSearched: [] } }) })

    const reading = screen.getByRole('region', { name: 'O que foi lido na web' })
    expect(reading).toHaveTextContent('não coletado: nenhuma página aberta')
    expect(reading).not.toHaveTextContent('nada ficou sem coletar')
  })

  it('counts apart the pages that did not open', () => {
    const { web } = makeTiktokRoundData()
    const pages = [
      { url: 'https://example.com/read', competitor: null, opened: true },
      { url: 'https://example.com/blocked', competitor: null, opened: false },
    ]
    renderTiktokRound(<SummarySection />, { data: makeData({ web: { ...web, pages, searches: [] } }) })

    expect(screen.getByRole('region', { name: 'O que foi lido na web' })).toHaveTextContent(
      '1 página lida, 1 não abriu e 0 buscas na web',
    )
  })

  it('shows the queries done per block and lists what is missing', () => {
    const queries = [
      { number: 1, status: TiktokQueryStatus.DONE, reason: null },
      { number: 2, status: TiktokQueryStatus.NOT_SEEN, reason: 'the tool did not open' },
    ]
    renderTiktokRound(<SummarySection />, {
      data: makeData({ queries, notCollected: [{ item: 'Formato: carrossel', reason: 'not shown' }] }),
    })

    const coverage = screen.getByRole('region', { name: 'Quanto foi coletado' })
    expect(coverage).toHaveTextContent('1 de 33consultas feitas')
    expect(coverage).toHaveTextContent('Formato: carrossel: not shown')
    expect(coverage).toHaveTextContent('Consulta 2: the tool did not open')
    expect(coverage).not.toHaveTextContent('não coletado:')
    expect(coverage).toHaveTextContent('Consultas que faltam: 3, 4, 5')
  })

  it.each([
    {
      scriptVersion: 2 as const,
      total: 51,
      ownBlock: 'Perfis das marcas',
      lastBlock: 'Anúncios da tl;dv',
      otherBlock: 'TikTok One',
    },
    {
      scriptVersion: undefined,
      total: 33,
      ownBlock: 'TikTok One',
      lastBlock: 'Creator Search Insights',
      otherBlock: 'Perfis das marcas',
    },
  ])(
    'counts a partial round out of the $total queries of its own script',
    ({ scriptVersion, total, ownBlock, lastBlock, otherBlock }) => {
      const queries = Array.from({ length: 20 }, (_, offset) => ({
        number: offset + 1,
        status: TiktokQueryStatus.DONE,
        reason: null,
      }))
      const missing = Array.from({ length: total - 20 }, (_, offset) => offset + 21)
      renderTiktokRound(<SummarySection />, { data: makeData({ scriptVersion, queries }) })

      const coverage = screen.getByRole('region', { name: 'Quanto foi coletado' })
      expect(coverage).toHaveTextContent(`20 de ${total}consultas feitas`)
      expect(coverage).toHaveTextContent(ownBlock)
      expect(coverage).toHaveTextContent(lastBlock)
      expect(coverage).not.toHaveTextContent(otherBlock)
      expect(within(coverage).getByText('Consultas que faltam:').closest('p')).toHaveTextContent(
        `Consultas que faltam: ${missing.join(', ')}`,
        { normalizeWhitespace: true },
      )
    },
  )

  it('takes the reader from the shortcuts to each part of the chapter', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    renderTiktokRound(<SummarySection />, { data: makeData() })

    await userEvent.click(screen.getByRole('button', { name: 'Conclusões' }))
    await userEvent.click(screen.getByRole('button', { name: 'O que foi lido' }))

    expect(scrollIntoView.mock.contexts).toEqual([
      document.getElementById('conclusoes'),
      document.getElementById('coleta'),
    ])
  })

  it('warns that there are conclusions supported by an example', () => {
    const data = makeData()
    const [conclusion] = data.summary?.conclusions ?? []
    const evidences = [{ ...makeTiktokAnnotationEvidence({ example: true }), chapterId: conclusion.evidences[0].chapterId }]
    renderTiktokRound(<SummarySection />, {
      data: { ...data, summary: { opening: null, conclusions: [{ ...conclusion, evidences }], explanation: null } },
    })

    expect(screen.getByText('Há conclusões apoiadas em exemplo; abra as evidências.')).toBeInTheDocument()
  })

  it('has no example warning when every evidence is real', () => {
    renderTiktokRound(<SummarySection />, { data: makeData() })

    expect(screen.queryByText(/apoiadas em exemplo/)).not.toBeInTheDocument()
  })
})
