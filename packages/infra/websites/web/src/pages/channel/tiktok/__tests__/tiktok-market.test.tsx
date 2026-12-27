import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  TiktokCertainty,
  TiktokEvidenceMarket,
  TiktokEvidenceWarning,
  TiktokRuleOrigin,
  TiktokRuleSubject,
  TiktokUsageDimension,
  type TiktokMarketStudy,
  type TiktokSizeEstimate,
} from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { makeTiktokWebEvidence } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { MarketSection } from '@/pages/channel/tiktok/components/chapters/market/market-section'

function makeSize(overrides: Partial<TiktokSizeEstimate> = {}): TiktokSizeEstimate {
  return {
    scope: 'meeting assistants worldwide',
    year: '2025',
    value: 'US$ 3 bi',
    projection: 'US$ 10 bi (2034)',
    growth: '20%',
    evidence: makeTiktokWebEvidence({ market: TiktokEvidenceMarket.ABROAD, publishedAt: '2026-01-10' }),
    ...overrides,
  }
}

function renderMarket(market: Partial<TiktokMarketStudy> = {}) {
  return renderTiktokRound(<MarketSection />, {
    data: { market: { opening: null, usage: [], sizes: [], alternatives: [], rules: [], ...market } },
  })
}

describe('market chapter', () => {
  it('separates where the tool is used in Brazil from abroad and warns that who evaluates may not buy', async () => {
    renderMarket({
      usage: [
        {
          dimension: TiktokUsageDimension.SECTOR,
          label: 'consulting firms',
          evidences: [makeTiktokWebEvidence({ statement: 'brazilian consultants use it' })],
        },
        {
          dimension: TiktokUsageDimension.EVALUATOR_SIZE,
          label: 'small companies',
          evidences: [makeTiktokWebEvidence({ market: TiktokEvidenceMarket.UNSTATED })],
        },
      ],
    })

    const brazil = screen.getByRole('heading', { name: 'Brasil' }).parentElement as HTMLElement
    const abroad = screen.getByRole('heading', { name: 'Exterior e país não informado' }).parentElement as HTMLElement
    expect(brazil).toHaveTextContent('setorconsulting firms')
    expect(brazil).not.toHaveTextContent('small companies')
    expect(abroad).toHaveTextContent('porte de quem avaliasmall companies')
    expect(screen.getByText('quem avalia uma ferramenta não é necessariamente quem compra')).toBeInTheDocument()

    await userEvent.click(within(brazil).getByText('consulting firms'))

    expect(within(brazil).getByText('brazilian consultants use it')).toBeVisible()
  })

  it('shows in each column only the evidence of that market for a use seen in both', async () => {
    renderMarket({
      usage: [
        {
          dimension: TiktokUsageDimension.SECTOR,
          label: 'law firms',
          evidences: [
            makeTiktokWebEvidence({ statement: 'brazilian lawyers use it' }),
            makeTiktokWebEvidence({ statement: 'foreign lawyers use it', market: TiktokEvidenceMarket.ABROAD }),
          ],
        },
      ],
    })

    const brazil = screen.getByRole('heading', { name: 'Brasil' }).parentElement as HTMLElement
    const abroad = screen.getByRole('heading', { name: 'Exterior e país não informado' }).parentElement as HTMLElement
    await userEvent.click(within(brazil).getByText('law firms'))
    await userEvent.click(within(abroad).getByText('law firms'))

    expect(within(brazil).getByText('brazilian lawyers use it')).toBeVisible()
    expect(brazil).not.toHaveTextContent('foreign lawyers use it')
    expect(within(abroad).getByText('foreign lawyers use it')).toBeVisible()
    expect(abroad).not.toHaveTextContent('brazilian lawyers use it')
  })

  it('keeps repeated alternatives, rules and uses as separate lines', () => {
    const logError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const evidences = [makeTiktokWebEvidence()]
    const alternative = {
      name: 'notebook',
      feature: 'notes by hand',
      plan: 'free',
      portuguese: 'yes',
      limit: 'none',
      evidences,
    }
    const rule = {
      subject: Object.values(TiktokRuleSubject)[0],
      point: 'say it is an ad',
      origin: Object.values(TiktokRuleOrigin)[0],
      evidence: evidences[0],
    }
    const use = { dimension: Object.values(TiktokUsageDimension)[0], label: 'law firms', evidences }

    renderMarket({ alternatives: [alternative, alternative], rules: [rule, rule], usage: [use, use] })

    expect(screen.getAllByText('notes by hand')).toHaveLength(2)
    expect(screen.getAllByText('say it is an ad')).toHaveLength(2)
    expect(logError).not.toHaveBeenCalled()
    logError.mockRestore()
  })

  it('puts the size estimates side by side with the difference and no average', async () => {
    renderMarket({
      sizes: [
        makeSize(),
        makeSize({
          scope: 'transcription tools',
          value: 'US$ 5 bi',
          projection: 'US$ 25 bi (2031)',
          evidence: makeTiktokWebEvidence({
            market: TiktokEvidenceMarket.ABROAD,
            sourceName: 'report seller',
            publishedAt: '2025-05-02',
            warnings: [TiktokEvidenceWarning.INTERESTED_SOURCE],
          }),
        }),
      ],
    })

    const table = screen.getByRole('table', { name: 'Estimativas de tamanho' })
    expect(table).toHaveTextContent('meeting assistants worldwide2025US$ 3 biUS$ 10 bi (2034)20%')
    expect(table).toHaveTextContent('transcription tools2025US$ 5 biUS$ 25 bi (2031)20%report seller (vende relatório)')
    expect(table.textContent?.match(/vende relatório/g)).toHaveLength(1)
    const part = document.getElementById('mercado-tamanho') as HTMLElement
    expect(part).toHaveTextContent(
      'As projeções vão de US$ 10 bi (2034) a US$ 25 bi (2031), uma diferença de US$ 15 bi, com recortes e anos diferentes. Serve como sinal de que cresce, não como valor.',
    )
    expect(part).toHaveTextContent('Brasil: número próprio não achado nas páginas abertas')

    for (const scope of ['meeting assistants worldwide', 'transcription tools']) {
      await userEvent.click(within(table).getByRole('button', { name: `ver fonte: ${scope}` }))
    }

    expect(table).toHaveTextContent('publicado em 10/01/2026')
    expect(table).toHaveTextContent('publicado em 02/05/2025')
  })

  it('sends the reader to the table when the projections cannot be compared', () => {
    renderMarket({
      sizes: [makeSize({ evidence: makeTiktokWebEvidence() }), makeSize({ projection: 'not shown' })],
    })

    const part = document.getElementById('mercado-tamanho') as HTMLElement
    expect(part).toHaveTextContent('Sem projeções comparáveis; veja a tabela.')
    expect(part).not.toHaveTextContent('Brasil: número próprio')
    expect(part).not.toHaveTextContent('Serve como sinal')
  })

  it('shows what each alternative does, on which plan, in Portuguese or not and with which limit', () => {
    renderMarket({
      alternatives: [
        {
          name: 'Google Meet',
          feature: 'writes the notes',
          plan: 'paid plan only',
          portuguese: 'yes',
          limit: 'one hour',
          evidences: [makeTiktokWebEvidence()],
        },
      ],
    })

    const table = screen.getByRole('table', { name: 'Alternativas' })
    expect(table).toHaveTextContent('Google Meetwrites the notespaid plan onlyyesone hour')
  })

  it('tells where each Brazilian rule comes from and that it is not legal advice', () => {
    renderMarket({
      rules: [
        {
          subject: TiktokRuleSubject.MEETING_RECORDING,
          point: 'tell everyone before recording',
          origin: TiktokRuleOrigin.LAW,
          evidence: makeTiktokWebEvidence(),
        },
        {
          subject: TiktokRuleSubject.CREATOR_ADVERTISING,
          point: 'label the paid post',
          origin: TiktokRuleOrigin.OFFICIAL_GUIDE,
          evidence: makeTiktokWebEvidence(),
        },
      ],
    })

    const recording = screen.getByRole('table', { name: 'Regras: gravação de reunião' })
    expect(recording).toHaveTextContent('tell everyone before recordinglei')
    expect(recording).not.toHaveTextContent('label the paid post')
    const advertising = screen.getByRole('table', { name: 'Regras: publicidade com criador' })
    expect(advertising).toHaveTextContent('label the paid postguia oficial')
    expect(screen.getByText('não é parecer jurídico')).toBeInTheDocument()
  })

  it('keeps every part and says it was not found when there is no data', () => {
    renderMarket({
      opening: {
        question: 'who buys?',
        answers: { brazil: 'não achado nas páginas abertas', abroad: 'small teams' },
        certainty: TiktokCertainty.LOW,
        certaintyReason: 'one page',
        unknowns: [{ item: 'buyer in Brazil', searchedIn: 'official statistics' }],
      },
    })

    expect(screen.getByText('who buys?')).toBeInTheDocument()
    expect(screen.getByText(/official statistics/)).toBeInTheDocument()
    for (const label of ['Quem usa', 'Tamanho', 'No lugar da ferramenta', 'Regras']) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
    for (const id of ['mercado-uso', 'mercado-alternativas', 'mercado-regras', 'mercado-tamanho']) {
      expect(document.getElementById(id)).toHaveTextContent('não achado nas páginas abertas')
    }
    expect(within(document.getElementById('mercado-uso') as HTMLElement).getAllByText('não achado nas páginas abertas')).toHaveLength(2)
  })
})
