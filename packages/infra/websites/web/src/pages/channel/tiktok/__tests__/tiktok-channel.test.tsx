import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokCertainty,
  TiktokEvidenceMarket,
  TiktokMarket,
  TiktokMeasureTopic,
  TiktokReachTopic,
  type TiktokChannelStudy,
} from '@/api/models/tiktok-round-data'
import { makeTiktokWebEvidence } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { ChannelSection } from '@/pages/channel/tiktok/components/chapters/channel/channel-section'

function renderChannel(channel: Partial<TiktokChannelStudy> = {}) {
  return renderTiktokRound(<ChannelSection />, {
    isNotCollected: true,
    data: { channel: { opening: null, reach: [], trending: [], cases: [], measures: [], ...channel } },
  })
}

function getPart(name: string) {
  return screen.getByRole('heading', { level: 3, name }).closest('div[id]') as HTMLElement
}

describe('TikTok channel chapter', () => {
  it('answers the opening and lists the parts with the initial research last', () => {
    renderChannel({
      opening: {
        question: 'Vale a pena estar no TikTok?',
        answers: { brazil: 'Sim no Brasil', abroad: 'Sim no exterior' },
        certainty: TiktokCertainty.LOW,
        certaintyReason: 'poucas fontes',
        unknowns: [],
      },
    })

    expect(screen.getByText('Vale a pena estar no TikTok?')).toBeInTheDocument()
    const shortcuts = within(screen.getByRole('navigation')).getAllByRole('button')
    expect(shortcuts.map((shortcut) => shortcut.textContent)).toEqual([
      'O que os estudos medem',
      'Uso e busca',
      'Em alta',
      'Casos de software',
      'Pesquisa inicial',
    ])
    const headings = screen.getAllByRole('heading', { level: 3 })
    expect(headings.map((heading) => heading.textContent)).toEqual([
      'O que os estudos medem',
      'Uso e busca',
      'Em alta',
      'Casos de software no TikTok',
      'Pesquisa inicial',
    ])
    expect(screen.getByText('Este canal ainda não foi coletado.')).toBeInTheDocument()
  })

  it('shows what each study measured, its sample, author and what it does not prove', async () => {
    renderChannel({
      measures: [
        {
          topic: TiktokMeasureTopic.FREQUENCY,
          finding: 'três por semana tiveram mais views',
          sample: null,
          measuredBy: 'Ferramenta X',
          doesNotProve: 'não prova causa',
          evidence: makeTiktokWebEvidence({ statement: 'frase da fonte' }),
        },
      ],
    })

    const table = screen.getByRole('table', { name: 'O que os estudos medem' })
    for (const text of ['três por semana tiveram mais views', 'não informado', 'Ferramenta X', 'não prova causa']) {
      expect(within(table).getByText(text)).toBeInTheDocument()
    }
    expect(screen.queryByText('frase da fonte')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Fonte de Ferramenta X/ }))

    expect(screen.getByText('frase da fonte')).toBeInTheDocument()
  })

  it('separates reach and trending subjects by market and says when one has nothing', () => {
    renderChannel({
      reach: [
        { topic: TiktokReachTopic.AGE, market: TiktokMarket.BRAZIL, title: '40% têm até 24 anos', evidence: makeTiktokWebEvidence() },
      ],
      trending: [
        { subject: 'reuniões com IA', market: TiktokMarket.ABROAD, measured: 'buscas no Google', evidence: makeTiktokWebEvidence() },
      ],
    })

    const [brazilReach, abroadReach] = within(getPart('Uso e busca')).getAllByRole('heading', { level: 4 })
    expect(brazilReach.parentElement).toHaveTextContent('40% têm até 24 anos')
    expect(abroadReach.parentElement).toHaveTextContent('não achado nas páginas abertas')
    const [brazilTrend, abroadTrend] = within(getPart('Em alta')).getAllByRole('heading', { level: 4 })
    expect(brazilTrend.parentElement).toHaveTextContent('não achado nas páginas abertas')
    expect(abroadTrend).toHaveTextContent('Exterior e país não informado')
    expect(abroadTrend.parentElement).toHaveTextContent('reuniões com IA')
    expect(abroadTrend.parentElement).toHaveTextContent('buscas no Google')
  })

  it('tells what each software case measured and that no Brazilian case was found', () => {
    renderChannel({
      cases: [
        {
          company: 'Acme',
          measured: 'cadastros declarados',
          forBusinesses: 'sim',
          toldBy: 'a própria empresa',
          evidence: makeTiktokWebEvidence({ market: TiktokEvidenceMarket.ABROAD }),
        },
      ],
    })

    const table = screen.getByRole('table', { name: 'Casos de software' })
    for (const text of ['Acme', 'cadastros declarados', 'sim', 'a própria empresa']) {
      expect(within(table).getByText(text)).toBeInTheDocument()
    }
    expect(screen.getByText('Caso brasileiro: não achado nas páginas abertas.')).toBeInTheDocument()
  })

  it('keeps every part on screen when nothing was found', () => {
    renderChannel()

    expect(getPart('O que os estudos medem')).toHaveTextContent('não achado nas páginas abertas')
    expect(getPart('Casos de software no TikTok')).toHaveTextContent('não achado nas páginas abertas')
    expect(screen.queryByText(/Caso brasileiro/)).not.toBeInTheDocument()
  })
})
