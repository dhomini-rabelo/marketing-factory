import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokEvidenceWarning,
  TiktokMarket,
  TiktokQueryStatus,
  TiktokStatementKind,
  type TiktokCreator,
  type TiktokCreatorPayment,
  type TiktokCreatorsStudy,
  type TiktokWebMention,
} from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokContentSheet,
  makeTiktokCreator,
  makeTiktokRealCreator,
  makeTiktokRoundData,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { CreatorsSection } from '@/pages/channel/tiktok/components/chapters/creators/creators-section'

function renderCreators(creators: Partial<TiktokCreatorsStudy> = {}) {
  const data = makeTiktokRoundData()

  return renderTiktokRound(<CreatorsSection />, {
    data: { creators: { ...data.creators, ...creators } },
    round: { collectedAt: '2026-12-24' },
  })
}

function makeTiktokPayment(overrides: Partial<TiktokCreatorPayment> = {}): TiktokCreatorPayment {
  return {
    payer: 'Brand',
    network: 'TikTok',
    value: 'US$ 20',
    rule: 'per approved video',
    market: TiktokMarket.ABROAD,
    evidence: makeTiktokWebEvidence(),
    ...overrides,
  }
}

function makeTiktokWebMention(overrides: Partial<TiktokWebMention> = {}): TiktokWebMention {
  return {
    name: 'Kananda',
    market: TiktokMarket.BRAZIL,
    note: 'study and science',
    evidence: makeTiktokWebEvidence(),
    ...overrides,
  }
}

const getPart = (id: string) => document.getElementById(id) as HTMLElement

const getTable = (name: string) => screen.getByRole('table', { name })

const getMarketList = (market: string) => screen.getByRole('region', { name: `Perfis com dado faltando: ${market}` })

describe('TikTok creators chapter', () => {
  it('keeps the question visible without an opening and links to the parts', () => {
    renderCreators({
      opening: null,
      real: [makeTiktokRealCreator(), makeTiktokRealCreator({ market: TiktokMarket.ABROAD })],
      payments: [makeTiktokPayment(), makeTiktokPayment({ market: TiktokMarket.BRAZIL })],
      webMentions: [makeTiktokWebMention(), makeTiktokWebMention({ market: TiktokMarket.ABROAD })],
    })

    const chapter = screen.getByRole('region', { name: 'Criadores' })

    expect(within(chapter).getByText('não achado nas páginas abertas')).toBeInTheDocument()
    expect(within(chapter).getByRole('button', { name: 'Criadores reais' })).toBeInTheDocument()
    expect(within(chapter).getByRole('button', { name: 'O que falta confirmar' })).toBeInTheDocument()
  })

  it('lists the confirmed creators of each market with size and date', () => {
    renderCreators({
      real: [
        makeTiktokRealCreator({ handle: '@ana', niche: 'study tips', size: '120 mil', brands: 'Gauth' }),
        makeTiktokRealCreator({ handle: '@bob', market: TiktokMarket.ABROAD, size: '2 mi', sizeDate: 'julho de 2026' }),
      ],
    })

    const brazil = getTable('Criadores reais: Brasil')
    const abroad = getTable('Criadores reais: Exterior')

    expect(within(brazil).getByText('@ana')).toBeInTheDocument()
    expect(within(brazil).getByText('study tips')).toBeInTheDocument()
    expect(within(brazil).getByText('120 mil')).toBeInTheDocument()
    expect(within(brazil).getByText('data: 20/12/2026')).toBeInTheDocument()
    expect(within(brazil).getByText('Gauth')).toBeInTheDocument()
    expect(within(brazil).queryByText('@bob')).not.toBeInTheDocument()
    expect(within(abroad).getByText('data: julho de 2026')).toBeInTheDocument()
  })

  it('says what the source does not inform, without estimating it', async () => {
    renderCreators({
      real: [makeTiktokRealCreator({ handle: '@ana', size: null, sizeDate: null, evidence: null })],
    })

    const brazil = getTable('Criadores reais: Brasil')

    expect(within(brazil).getAllByText('não informado')).toHaveLength(2)
    expect(within(brazil).getByText('tamanho não informado')).toBeInTheDocument()
    expect(within(brazil).getByText('data não informada')).toBeInTheDocument()

    await userEvent.click(within(brazil).getByRole('button', { name: 'Fonte de @ana' }))

    expect(within(brazil).getByText('Fonte: não informado')).toBeInTheDocument()
  })

  it('opens the source of a confirmed creator', async () => {
    renderCreators({
      real: [makeTiktokRealCreator({ handle: '@ana', evidence: makeTiktokWebEvidence({ statement: 'Ana has 120k' }) })],
    })

    await userEvent.click(screen.getByRole('button', { name: 'Fonte de @ana' }))

    expect(screen.getByText('Ana has 120k')).toBeInTheDocument()
  })

  it('keeps apart who is not confirmed and says what is missing', () => {
    renderCreators({
      real: [
        makeTiktokRealCreator({
          handle: '@carla',
          confirmed: false,
          sizeDate: null,
          missing: ['date of the size', 'network of the number'],
          evidence: makeTiktokWebEvidence({ sourceName: 'Some list', url: 'https://example.com/list' }),
        }),
        makeTiktokRealCreator({
          handle: '@dan',
          market: TiktokMarket.ABROAD,
          confirmed: false,
          size: null,
          sizeDate: null,
          evidence: makeTiktokWebEvidence({ sourceName: 'Printed guide', url: 'page 3' }),
        }),
      ],
    })

    const brazil = getMarketList('Brasil')
    const abroad = getMarketList('Exterior')

    expect(within(brazil).getByText('@carla')).toBeInTheDocument()
    expect(within(brazil).getByText('Falta: date of the size; network of the number')).toBeInTheDocument()
    expect(within(brazil).getByText('data não informada')).toBeInTheDocument()
    expect(within(brazil).getByRole('link', { name: 'Some list' })).toHaveAttribute('href', 'https://example.com/list')
    expect(within(abroad).getByText('Falta: não informado')).toBeInTheDocument()
    expect(within(abroad).getByText('Printed guide')).toBeInTheDocument()
    expect(within(abroad).queryByRole('link')).not.toBeInTheDocument()
    expect(within(getPart('criadores-reais')).queryByText('@carla')).not.toBeInTheDocument()
  })

  it('says when a market has nobody to list', () => {
    renderCreators({ real: [] })

    expect(within(getPart('criadores-reais')).getAllByText('não achado nas páginas abertas')).toHaveLength(2)
    expect(within(getPart('criadores-faltando')).getAllByText('não achado nas páginas abertas')).toHaveLength(2)
    expect(screen.queryByText('nenhum perfil com dado faltando')).not.toBeInTheDocument()
  })

  it('says no profile is missing data when every profile of the market is confirmed', () => {
    renderCreators({ real: [makeTiktokRealCreator(), makeTiktokRealCreator({ market: TiktokMarket.ABROAD })] })

    expect(within(getPart('criadores-faltando')).getAllByText('nenhum perfil com dado faltando')).toHaveLength(2)
  })

  it('says it was not collected when no page was opened', () => {
    const data = makeTiktokRoundData()

    renderTiktokRound(<CreatorsSection />, {
      data: {
        web: { ...data.web, pages: [] },
        creators: { ...data.creators, real: [], payments: [], webMentions: [], cited: [] },
      },
    })

    for (const id of ['criadores-reais', 'criadores-faltando', 'criadores-pagamentos', 'criadores-web']) {
      expect(within(getPart(id)).getAllByText('não coletado: nenhuma página aberta')).toHaveLength(2)
    }
    expect(screen.queryByText('não achado nas páginas abertas')).not.toBeInTheDocument()
  })

  it('marks a number older than the year before the round', () => {
    renderCreators({
      real: [
        makeTiktokRealCreator({ handle: '@old', sizeDate: '2024-05-02' }),
        makeTiktokRealCreator({ handle: '@recent', sizeDate: '2025-05-02' }),
      ],
    })

    const brazil = getTable('Criadores reais: Brasil')

    expect(within(brazil).getByText('número antigo, de 2024')).toBeInTheDocument()
    expect(within(brazil).queryByText('número antigo, de 2025')).not.toBeInTheDocument()
  })

  it('lists what each market pays, with the network, the value, the rule and the warnings', () => {
    renderCreators({
      payments: [
        makeTiktokPayment({
          payer: 'tl;dv, ambassador',
          network: 'TikTok or X',
          value: 'US$ 50 per video',
          rule: 'public profile only',
          evidence: makeTiktokWebEvidence({
            warnings: [TiktokEvidenceWarning.INTERESTED_SOURCE, TiktokEvidenceWarning.REUSED],
          }),
        }),
        makeTiktokPayment({ payer: 'Price list', market: TiktokMarket.BRAZIL, value: 'R$ 300' }),
      ],
    })

    const abroad = getTable('Quanto se paga: Exterior')
    const brazil = getTable('Quanto se paga: Brasil')

    expect(within(abroad).getByText('tl;dv, ambassador')).toBeInTheDocument()
    expect(within(abroad).getByText('TikTok or X')).toBeInTheDocument()
    expect(within(abroad).getByText('US$ 50 per video')).toBeInTheDocument()
    expect(within(abroad).getByText('public profile only')).toBeInTheDocument()
    expect(within(abroad).getByText('fonte interessada · reaproveitado')).toBeInTheDocument()
    expect(within(abroad).queryByText('Price list')).not.toBeInTheDocument()
    expect(within(brazil).getByText('R$ 300')).toBeInTheDocument()
  })

  it('opens the source of a payment', async () => {
    renderCreators({
      payments: [makeTiktokPayment({ payer: 'Gauth', evidence: makeTiktokWebEvidence({ statement: 'pays per view' }) })],
    })

    await userEvent.click(screen.getByRole('button', { name: 'Fonte de Gauth' }))

    expect(screen.getByText('pays per view')).toBeInTheDocument()
  })

  it('keeps two payments of the same payer and says when a market has none', () => {
    renderCreators({
      payments: [
        makeTiktokPayment({ payer: 'Gauth', network: 'TikTok' }),
        makeTiktokPayment({ payer: 'Gauth', network: 'Instagram' }),
      ],
    })

    const part = getPart('criadores-pagamentos')

    expect(within(part).getAllByText('Gauth')).toHaveLength(2)
    expect(within(part).getAllByText('não achado nas páginas abertas')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Quanto se paga' })).toBeInTheDocument()
  })

  it('shows five creators until asked for more', async () => {
    renderCreators({ real: Array.from({ length: 6 }, (_, index) => makeTiktokRealCreator({ handle: `@c${index}` })) })

    expect(screen.queryByText('@c5')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'ver mais 1' }))

    expect(screen.getByText('@c5')).toBeInTheDocument()
  })

  it('shows who the web cites per market, with the link of the page', () => {
    renderCreators({
      webMentions: [
        makeTiktokWebMention({
          evidence: makeTiktokWebEvidence({ sourceName: 'Forbes', url: 'https://example.com/forbes' }),
        }),
      ],
      cited: [
        {
          handle: '@ana',
          market: TiktokMarket.BRAZIL,
          page: 'List of 10 productivity profiles',
          note: 'cited for a video about notes',
          evidence: { origin: 'example', statement: 'profile cited on this page' },
        },
        {
          handle: '@bob',
          market: TiktokMarket.ABROAD,
          page: 'https://example.com/newsletter',
          note: 'talks about meeting tools',
          evidence: makeTiktokAnnotationEvidence({ url: 'https://example.com/seen' }),
        },
      ],
    })

    const brazil = screen.getByRole('region', { name: 'Quem a web cita: Brasil' })
    const abroad = screen.getByRole('region', { name: 'Quem a web cita: Exterior' })
    const names = within(brazil)
      .getAllByRole('listitem')
      .map((item) => item.firstElementChild?.textContent)

    expect(names).toEqual(['Kananda', '@ana'])
    expect(within(brazil).getByRole('link', { name: 'Forbes' })).toHaveAttribute('href', 'https://example.com/forbes')
    expect(within(brazil).getByText('List of 10 productivity profiles')).toBeInTheDocument()
    expect(within(brazil).getByText('exemplo')).toBeInTheDocument()
    expect(within(abroad).getByRole('link', { name: 'página que cita' })).toHaveAttribute(
      'href',
      'https://example.com/newsletter',
    )
    expect(within(abroad).queryByText('Kananda')).not.toBeInTheDocument()
  })

  it('says when the web cites nobody in a market', () => {
    renderCreators()

    expect(screen.queryByText(/Até 5 por mercado/)).not.toBeInTheDocument()

    expect(within(getPart('criadores-web')).getAllByText('não achado nas páginas abertas')).toHaveLength(2)
  })
})

describe('TikTok creators chapter, profiles with a watched video', () => {
  const getProfiles = (market: string) => screen.getByRole('region', { name: `Perfis: ${market}` })

  const getTypes = (market: string) => screen.getByRole('region', { name: `Tipos: ${market}` })

  function makeWatched(handle: string, overrides: Partial<TiktokCreator> = {}) {
    const creator = makeTiktokCreator({ handle, ...overrides })

    return { ...creator, video: { ...creator.video, opening: `opening of ${handle}` } }
  }

  function renderWithoutTool(creators: Partial<TiktokCreatorsStudy> = {}) {
    const data = makeTiktokRoundData()

    return renderTiktokRound(<CreatorsSection />, {
      data: {
        creators: { ...data.creators, fromTool: [], ...creators },
        queries: data.queries.map((query) => ({
          ...query,
          status: TiktokQueryStatus.NOT_SEEN,
          reason: 'sem conta de anunciante',
        })),
      },
    })
  }

  it('lets a long handle break so the profiles table stays inside its card', () => {
    renderWithoutTool({ fromTool: [makeWatched('@ana.ferramentas.de.reuniao')] })

    expect(within(getProfiles('Brasil')).getByText('@ana.ferramentas.de.reuniao').parentElement).toHaveClass('wrap-anywhere')
  })

  it('shows each creator of a market with the watched video', async () => {
    const creator = makeTiktokCreator({
      handle: '@ana',
      country: 'Brasil',
      type: 'Produtividade',
      followers: '10 mil',
      sponsored: { missing: 'the profile does not say' },
      reason: 'talks about minutes',
    })

    renderCreators({
      fromTool: [
        {
          ...creator,
          video: {
            ...creator.video,
            opening: 'my minutes write themselves',
            views: '14 mil',
            sheet: makeTiktokContentSheet({ theme: { kind: TiktokStatementKind.HYPOTHESIS, text: 'free minutes' } }),
            evidence: makeTiktokAnnotationEvidence({ url: 'https://example.com/video', example: true }),
          },
        },
      ],
    })

    const brazil = getProfiles('Brasil')

    expect(within(brazil).getByText('Brasil · Produtividade')).toBeInTheDocument()
    expect(within(brazil).getByText('“my minutes write themselves”')).toBeInTheDocument()
    expect(within(brazil).getByText(/vídeo, demonstração · informal · free minutes/)).toHaveTextContent(
      '14 mil visualizações',
    )
    expect(within(brazil).getByRole('link', { name: 'ver vídeo' })).toHaveAttribute('href', 'https://example.com/video')
    expect(within(brazil).getByText('10 mil')).toBeInTheDocument()
    expect(within(brazil).getByText('não coletado')).toHaveAttribute('title', 'não coletado: the profile does not say')
    expect(within(getPart('criadores-perfis')).getByText('exemplo')).toBeInTheDocument()

    await userEvent.click(within(brazil).getByRole('button', { name: 'Detalhe de @ana' }))

    expect(within(brazil).getByText('talks about minutes')).toBeInTheDocument()
  })

  it('keeps the video when its views are unknown', () => {
    const creator = makeWatched('@ana')

    renderCreators({ fromTool: [{ ...creator, video: { ...creator.video, views: { missing: 'not shown' } } }] })

    const brazil = getProfiles('Brasil')

    expect(within(brazil).getByText('visualizações: sem dado')).toBeInTheDocument()
    expect(within(brazil).getByText('“opening of @ana”')).toBeInTheDocument()
  })

  it('counts the creators found in Brazil and the words used, without filling the list with foreigners', () => {
    renderCreators({
      fromTool: [makeWatched('@gringo', { market: TiktokMarket.ABROAD })],
      foundInBrazil: 3,
      searchedWords: ['reunião', 'meeting notes'],
    })

    const part = getPart('criadores-perfis')

    expect(within(part).getByText('Criadores do Brasil achados: 3')).toBeInTheDocument()
    expect(within(part).getByText('Palavras usadas nas buscas dos dois mercados: reunião, meeting notes')).toBeInTheDocument()
    expect(within(getProfiles('Brasil')).getByText('procurado, nada encontrado')).toBeInTheDocument()
    expect(within(getProfiles('Brasil')).queryByText('@gringo')).not.toBeInTheDocument()
    expect(within(getProfiles('Exterior')).getByText('@gringo')).toBeInTheDocument()
  })

  it('says why TikTok One was not collected and keeps who the web cites', () => {
    renderWithoutTool({ webMentions: [makeTiktokWebMention()], foundInBrazil: 0 })

    const reason = 'não coletado: sem conta de anunciante'
    const part = getPart('criadores-perfis')

    expect(within(part).getAllByText(reason)).toHaveLength(2)
    expect(within(getPart('criadores-tipos')).getAllByText(reason)).toHaveLength(2)
    expect(within(part).queryByText(/Criadores do Brasil achados/)).not.toBeInTheDocument()
    expect(within(getPart('criadores-web')).getByText('Kananda')).toBeInTheDocument()
  })

  it.each([1, 2, 5, 6, 7, 8, 9, 10, 11, 12])(
    'counts the creators found in Brazil when only the search %i was done',
    (search) => {
      const data = makeTiktokRoundData()

      renderTiktokRound(<CreatorsSection />, {
        data: {
          creators: { ...data.creators, foundInBrazil: 3 },
          queries: data.queries.map((query) => ({
            ...query,
            status: query.number === search ? TiktokQueryStatus.DONE : TiktokQueryStatus.NOT_SEEN,
          })),
        },
      })

      expect(screen.getByText('Criadores do Brasil achados: 3')).toBeInTheDocument()
    },
  )

  it('says nothing about creators of Brazil when only the searches abroad were done', () => {
    const data = makeTiktokRoundData()

    renderTiktokRound(<CreatorsSection />, {
      data: {
        creators: { ...data.creators, foundInBrazil: 0 },
        queries: data.queries.map((query) => ({
          ...query,
          status: [3, 4, 13, 14, 15, 16].includes(query.number)
            ? TiktokQueryStatus.DONE
            : TiktokQueryStatus.NOT_SEEN,
        })),
      },
    })

    expect(screen.queryByText(/Criadores do Brasil achados/)).not.toBeInTheDocument()
  })

  it('says nothing about creators of Brazil on a round of script version 2, which has no TikTok One', () => {
    const data = makeTiktokRoundData()

    renderTiktokRound(<CreatorsSection />, {
      data: { scriptVersion: 2, creators: { ...data.creators, foundInBrazil: 3 } },
    })

    expect(screen.queryByText(/Criadores do Brasil achados/)).not.toBeInTheDocument()
  })

  it('says there is no opening written down instead of quoting nothing', () => {
    const creator = makeTiktokCreator({ handle: '@mute' })

    renderCreators({ fromTool: [{ ...creator, video: { ...creator.video, opening: '' } }] })

    expect(within(getPart('criadores-perfis')).getByText('sem abertura anotada')).toBeInTheDocument()
  })

  it('counts the types of creator of each market with a watched opening', async () => {
    renderCreators({
      fromTool: [
        makeWatched('@ana', { type: 'professor' }),
        makeWatched('@bia', { type: 'professor' }),
        ...['b', 'c', 'd', 'e', 'f'].map((type) => makeWatched(`@${type}`, { type })),
        makeWatched('@bob', { market: TiktokMarket.ABROAD, type: 'founder' }),
      ],
    })

    const brazil = getTypes('Brasil')

    expect(within(brazil).getByText('professor')).toBeInTheDocument()
    expect(within(brazil).getByText('2 de 7 criadores')).toBeInTheDocument()
    expect(within(brazil).getByText('“opening of @ana”')).toBeInTheDocument()
    expect(within(brazil).queryByText('founder')).not.toBeInTheDocument()
    expect(within(brazil).queryByText('f')).not.toBeInTheDocument()
    expect(within(getTypes('Exterior')).getByText('1 de 1 criadores')).toBeInTheDocument()

    await userEvent.click(within(brazil).getByRole('button', { name: 'ver mais 1' }))

    expect(within(brazil).getByText('f')).toBeInTheDocument()
  })
})
