import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokEvidenceMarket,
  TiktokGapMissing,
  TiktokMarket,
  type TiktokAd,
  type TiktokCrossReadingRow,
  type TiktokGap,
  type TiktokOpportunitiesStudy,
} from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokContentSheet,
  makeTiktokRoundData,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { OpportunitiesSection } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-section'

function makeRow(overrides: Partial<TiktokCrossReadingRow> = {}): TiktokCrossReadingRow {
  return {
    id: 'row-1',
    pain: 'forgetting what was agreed',
    market: TiktokMarket.BRAZIL,
    customers: {
      text: 'people forget',
      evidences: [makeTiktokWebEvidence({ statement: 'i always forget' })],
    },
    promisedBy: {
      text: 'two tools promise',
      evidences: [makeTiktokWebEvidence({ sourceName: 'promise page' })],
    },
    criticized: {
      text: 'one tool is criticized',
      evidences: [makeTiktokWebEvidence({ sourceName: 'review page' })],
    },
    contentTheme: 'meeting notes',
    suggests: 'record the next step',
    doesNotProve: 'that people would pay',
    ...overrides,
  }
}

function makeAdAbout(theme: string, overrides: Partial<TiktokAd> = {}): TiktokAd {
  return makeTiktokAd({
    sheet: makeTiktokContentSheet({
      theme: { ...makeTiktokContentSheet().theme, text: theme },
    }),
    ...overrides,
  })
}

function makeGap(overrides: Partial<TiktokGap> = {}): TiktokGap {
  return {
    id: 'gap-1',
    crossReadingId: 'row-1',
    title: 'nobody promises the next step',
    pain: 'forgetting what was agreed',
    missing: TiktokGapMissing.PROMISE,
    searchedIn: 'competitor pages',
    wouldConfirm: 'a test video',
    whoCanCheck: 'the marketing team',
    ...overrides,
  }
}

type RenderOpportunitiesOptions = {
  opportunities?: Partial<TiktokOpportunitiesStudy>
  ads?: TiktokAd[]
}

function renderOpportunities({ opportunities, ads = [] }: RenderOpportunitiesOptions = {}) {
  const base = makeTiktokRoundData()

  return renderTiktokRound(<OpportunitiesSection />, {
    data: {
      content: { ...base.content, ads },
      creators: { ...base.creators, fromTool: [] },
      opportunities: {
        ...base.opportunities,
        crossReading: [makeRow()],
        gaps: [],
        ...opportunities,
      },
    },
  })
}

function readMarket(label: string) {
  return within(screen.getByRole('region', { name: `Leitura cruzada: ${label}` }))
}

describe('opportunities chapter: cross reading', () => {
  it('counts the annotated items about each pain, in separate rows for each market', () => {
    renderOpportunities({
      opportunities: {
        crossReading: [
          makeRow(),
          makeRow({
            id: 'row-2',
            pain: 'writing minutes',
            contentTheme: 'minutes',
            market: TiktokMarket.ABROAD,
          }),
        ],
      },
      ads: [
        makeAdAbout('meeting notes'),
        makeAdAbout('pricing'),
        makeAdAbout('pricing', { market: TiktokMarket.ABROAD }),
        makeAdAbout('pricing', { market: TiktokMarket.ABROAD }),
      ],
    })

    const brazil = readMarket('Brasil')
    const abroad = readMarket('Exterior')
    expect(brazil.getByRole('row', { name: /forgetting what was agreed/ })).toHaveTextContent('1 de 2 itens anotados')
    expect(brazil.queryByText('writing minutes')).not.toBeInTheDocument()
    expect(abroad.getByRole('row', { name: /writing minutes/ })).toHaveTextContent('não apareceu nos 2 itens anotados')
    expect(screen.getByText(/não prova que faltem vídeos no TikTok/)).toBeInTheDocument()
  })

  it('opens a row with the source of each side, what it suggests and what it does not prove', async () => {
    renderOpportunities()

    const brazil = readMarket('Brasil')
    await userEvent.click(
      brazil.getByRole('button', {
        name: 'Ver as frases: forgetting what was agreed',
      }),
    )

    expect(brazil.getByText('i always forget')).toBeInTheDocument()
    expect(brazil.getByRole('link', { name: 'promise page' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://'),
    )
    expect(brazil.getByRole('link', { name: 'review page' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://'),
    )
    expect(brazil.getByText('record the next step')).toBeInTheDocument()
    expect(brazil.getByText('that people would pay')).toBeInTheDocument()
  })

  it('says the content was not collected in a market without annotated items', () => {
    renderOpportunities()

    expect(readMarket('Brasil').getByRole('row', { name: /forgetting/ })).toHaveTextContent('não coletado')
    expect(readMarket('Exterior').getByText('não achado nas páginas abertas')).toBeInTheDocument()
  })

  it('does not put a foreign voice where no brazilian one was found', async () => {
    renderOpportunities({
      opportunities: {
        crossReading: [
          makeRow({
            customers: {
              text: 'people abroad forget',
              evidences: [
                makeTiktokWebEvidence({
                  statement: 'i forget',
                  market: TiktokEvidenceMarket.ABROAD,
                }),
              ],
            },
          }),
        ],
      },
    })

    const brazil = readMarket('Brasil')
    await userEvent.click(brazil.getByRole('button', { name: /Ver as frases/ }))

    expect(brazil.getAllByText('sem frase brasileira achada')).toHaveLength(2)
    expect(brazil.queryByText('people abroad forget')).not.toBeInTheDocument()
    expect(brazil.queryByText('i forget')).not.toBeInTheDocument()
  })

  it('reaches all 8 rows of a market', async () => {
    renderOpportunities({
      opportunities: {
        crossReading: Array.from({ length: 8 }, (_, index) =>
          makeRow({ id: `row-${index}`, pain: `pain ${index + 1}` }),
        ),
      },
    })

    const brazil = readMarket('Brasil')
    expect(brazil.queryByText('pain 8')).not.toBeInTheDocument()

    await userEvent.click(brazil.getByRole('button', { name: 'ver mais 3' }))

    expect(brazil.getByText('pain 8')).toBeInTheDocument()
  })

  it('marks the content count as an example when the annotated items are examples', () => {
    renderOpportunities({
      ads: [
        makeAdAbout('meeting notes', {
          evidence: makeTiktokAnnotationEvidence({ example: true }),
        }),
      ],
    })

    expect(screen.getByText('Os anúncios e vídeos anotados são de exemplo.')).toBeInTheDocument()
  })
})

describe('opportunities chapter: empty spaces', () => {
  it('offers a shortcut to each part of the chapter', () => {
    renderOpportunities()

    const shortcuts = within(screen.getByRole('navigation', { name: 'Partes do capítulo' }))
    expect(shortcuts.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Leitura cruzada',
      'Espaços vazios',
      'Sugestões e testes',
    ])
  })

  it('shows what is missing, the pain of the linked row and how to check the hypothesis', () => {
    renderOpportunities({
      opportunities: {
        gaps: [
          makeGap(),
          makeGap({
            id: 'gap-2',
            title: 'no video about it',
            missing: TiktokGapMissing.CONTENT,
          }),
        ],
      },
      ads: [makeAdAbout('pricing')],
    })

    const promise = screen.getByRole('article', {
      name: 'nobody promises the next step',
    })
    expect(promise).toHaveTextContent('falta promessa')
    expect(promise).toHaveTextContent('Dorforgetting what was agreed · Brasil')
    expect(promise).toHaveTextContent('Onde foi procuradocompetitor pages')
    expect(promise).toHaveTextContent('O que confirmariaa test video')
    expect(promise).toHaveTextContent('Quem pode conferirthe marketing team')
    expect(screen.getByRole('article', { name: 'no video about it' })).toHaveTextContent('falta conteúdo')
    expect(screen.getByText(/ainda não confirmadas no TikTok/)).toBeInTheDocument()
  })

  it('hides the content spaces of a market whose content was not annotated and says so', () => {
    renderOpportunities({
      opportunities: {
        crossReading: [makeRow(), makeRow({ id: 'row-2', market: TiktokMarket.ABROAD })],
        gaps: [
          makeGap({
            title: 'brazil content',
            missing: TiktokGapMissing.CONTENT,
          }),
          makeGap({
            id: 'gap-2',
            title: 'abroad content',
            crossReadingId: 'row-2',
            missing: TiktokGapMissing.CONTENT,
          }),
          makeGap({
            id: 'gap-3',
            title: 'abroad promise',
            crossReadingId: 'row-2',
          }),
        ],
      },
      ads: [makeAdAbout('pricing')],
    })

    expect(screen.getByRole('article', { name: 'brazil content' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'abroad promise' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'abroad content' })).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'Exterior: 1 espaço de conteúdo não aparece: os anúncios e vídeos deste mercado não foram anotados',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText(/^Brasil: \d+ espaço/)).not.toBeInTheDocument()
  })

  it('says that no empty space was found instead of hiding the part', () => {
    renderOpportunities()

    expect(screen.getByRole('heading', { name: 'Espaços vazios' })).toBeInTheDocument()
    expect(screen.getByText('nenhum espaço vazio achado nas páginas abertas')).toBeInTheDocument()
  })
})
