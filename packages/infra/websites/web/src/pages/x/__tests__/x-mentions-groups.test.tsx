import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  type XCompetitor,
  XMentionGroup,
  type XMentionIndicator,
  type XRound,
  XStage,
  XStageStatus,
} from '@/api/models/x'
import {
  XBrandResponseStatus,
  type XMention,
  XMentionStance,
  type XSignal,
  XSignalKind,
  XSignalOrigin,
  XSpeakerInterest,
  XSpeakerRelation,
  XSwitchStatus,
} from '@/api/models/x-competitor'
import { XIndicatorUnit } from '@/api/models/x-indicators'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { buildFoundCompetitor, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import { buildIndicators, PROJECT_ID } from '@/pages/x/__tests__/x-render-page'
import { buildRound, buildStages } from '@/pages/x/__tests__/x-util-fixtures'
import { XMentionsChapter } from '@/pages/x/components/chapters/mentions/x-mentions-chapter'
import { XNavigationProvider } from '@/pages/x/components/x-navigation-provider'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { XRoundContext } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'

type Entry = [XMentionGroup, Partial<XMention>?]

function buildMention(number: number, overrides: Partial<XMention> = {}): XMention {
  const day = String((number % 27) + 1).padStart(2, '0')

  return {
    url: postUrl(number),
    publishedAt: `2026-11-${day}T12:00:00.000Z`,
    text: `Mencao ${number}.`,
    textPt: null,
    language: 'en',
    stance: XMentionStance.NEUTRAL,
    rivals: [],
    metrics: { views: 100, likes: number, replies: 0, reposts: 0, bookmarks: 0 },
    metricsApproximate: false,
    speaker: null,
    switch: null,
    brandResponse: null,
    eventId: null,
    ...overrides,
  }
}

function buildSignal(number: number, kind: XSignalKind, topic: string): XSignal {
  return {
    id: `s${number}`,
    origin: XSignalOrigin.MENTION,
    kind,
    topic,
    quote: `Trecho ${number}`,
    quotePt: null,
    language: 'en',
    date: null,
    sourceUrl: postUrl(number),
    brandReplied: null,
    itemUrl: null,
  }
}

function buildCompany(
  name: string,
  start: number,
  entries: Entry[],
  overrides: Partial<XCompetitor> = {},
) {
  const mentions = entries.map(([, mention], index) => buildMention(start + index, mention))
  const competitor = buildFoundCompetitor({ name, mentions, ...overrides })
  const groups: XMentionIndicator[] = entries.map(([group], index) => ({
    competitor: name,
    url: mentions[index].url,
    group,
  }))

  return { competitor, groups }
}

function repeat(length: number, entry: Entry): Entry[] {
  return Array.from({ length }, () => entry)
}

function Proof({ company, number }: { company: string; number: number }) {
  const { goTo } = useXNavigation()
  const destination = { chapterId: 'mentions' as const, companyName: company, partId: null }

  return (
    <button onClick={() => goTo(destination, buildXPostFocusKey(postUrl(number)))}>
      prova {company} {number}
    </button>
  )
}

type OpenOptions = {
  proofs?: { company: string; number: number }[]
  round?: Partial<XRound>
  nullKeys?: string[]
  areIndicatorsFailed?: boolean
}

function open(companies: ReturnType<typeof buildCompany>[], options: OpenOptions = {}) {
  const { proofs = [], nullKeys = [], areIndicatorsFailed = false } = options
  const round = buildRound({
    competitors: companies.map((company) => company.competitor),
    ...options.round,
  })
  const indicators = buildIndicators({
    mentions: companies.flatMap((company) => company.groups),
    indicators: nullKeys.map((key) => ({
      key,
      value: null,
      unit: XIndicatorUnit.COUNT,
      sample: 0,
      note: null,
      previous: null,
    })),
  })
  const value = {
    projectId: PROJECT_ID,
    summary: round,
    round,
    indicators: areIndicatorsFailed ? undefined : indicators,
    areIndicatorsFailed,
  }

  renderWithProviders(
    <XNavigationProvider>
      <XRoundContext.Provider value={value}>
        {proofs.map((proof) => (
          <Proof key={`${proof.company}${proof.number}`} {...proof} />
        ))}
        <XMentionsChapter />
      </XRoundContext.Provider>
    </XNavigationProvider>,
  )

  return userEvent.setup()
}

const chapter = () => within(screen.getByRole('region', { name: 'O que falam' }))
const group = (name: string) => within(chapter().getByRole('region', { name }))
const cards = (name: string) =>
  group(name)
    .queryAllByRole('list', { name: 'Menções' })
    .flatMap((list) => Array.from(list.children) as HTMLElement[])
const headings = () =>
  chapter()
    .queryAllByRole('heading', { level: 4 })
    .map((heading) => heading.textContent)
const select = (name: string) => chapter().getByRole('combobox', { name })

const TLDV = () =>
  buildCompany(
    'tl;dv',
    1,
    [
      [XMentionGroup.PRAISE],
      [XMentionGroup.COMPLAINTS],
      [XMentionGroup.COMPARISONS],
      [XMentionGroup.ONLY_MENTIONS],
      [XMentionGroup.REQUESTS],
      [XMentionGroup.SWITCHES],
    ],
    { signals: [buildSignal(2, XSignalKind.COMPLAINT, 'preço')] },
  )

describe('O que falam, grupos', () => {
  it('soma os grupos igual ao total, com as queixas primeiro e visíveis sem clique', () => {
    open([TLDV(), buildCompany('Fathom', 20, repeat(2, [XMentionGroup.COMPLAINTS]))])

    expect(headings()).toEqual([
      'Queixas (3)',
      'Trocas (1)',
      'Comparações (1)',
      'Pedidos e dúvidas (1)',
      'Elogios (1)',
      'Só citam (1)',
      'Como a empresa responde',
    ])
    expect(chapter().getByText('8 menções lidas')).toHaveAttribute('aria-live', 'polite')
    expect(cards('Queixas')).toHaveLength(3)
    cards('Queixas').forEach((card) => expect(card).toBeVisible())
    expect(group('Queixas').getByRole('heading', { name: 'preço (1)' })).toBeVisible()
    expect(group('Queixas').getByRole('heading', { name: 'Sem assunto marcado (2)' })).toBeVisible()
  })

  it('mostra 10 cards, contando cards e não assuntos, e abre todas', async () => {
    const signals = Array.from({ length: 12 }, (_, index) =>
      buildSignal(index + 1, XSignalKind.COMPLAINT, index < 9 ? 'preço' : 'suporte'),
    )
    const user = open([
      buildCompany('tl;dv', 1, repeat(12, [XMentionGroup.COMPLAINTS]), { signals }),
    ])

    expect(cards('Queixas')).toHaveLength(10)
    expect(group('Queixas').getByRole('heading', { name: 'suporte (3)' })).toBeInTheDocument()

    await user.click(group('Queixas').getByRole('button', { name: 'Ver as 12 queixas' }))

    expect(cards('Queixas')).toHaveLength(12)
    expect(group('Queixas').queryByRole('button')).not.toBeInTheDocument()
  })

  it('combina os filtros, conta o que sobrou e limpa', async () => {
    const vendor = {
      interest: XSpeakerInterest.VENDOR,
      relation: XSpeakerRelation.UNKNOWN,
      evidence: 'bio',
    }
    const user = open([
      buildCompany('tl;dv', 1, [
        [XMentionGroup.PRAISE, { language: 'pt', speaker: vendor }],
        [XMentionGroup.PRAISE, { language: 'pt' }],
        [XMentionGroup.COMPARISONS, { language: 'ja', speaker: vendor }],
      ]),
      buildCompany('Fathom', 20, [[XMentionGroup.PRAISE, { language: 'pt', speaker: vendor }]]),
    ])

    expect(chapter().queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument()

    await user.selectOptions(select('Empresa'), 'tl;dv')
    await user.selectOptions(select('Idioma'), 'pt')
    await user.selectOptions(select('Interesse'), 'vendor')

    expect(chapter().getByText('1 de 4 menções')).toBeInTheDocument()
    expect(cards('Elogios')).toHaveLength(1)
    expect(cards('Elogios')[0]).toHaveTextContent('Mencao 1.')

    await user.selectOptions(select('Idioma'), 'en')

    expect(chapter().getByText('0 de 4 menções')).toBeInTheDocument()
    expect(group('Queixas').getByText('Nenhuma queixa com estes filtros.')).toBeInTheDocument()

    await user.click(chapter().getByRole('button', { name: 'Limpar filtros' }))

    expect(chapter().getByText('4 menções lidas')).toBeInTheDocument()
  })

  it('filtra por assunto e ordena por mais interação', async () => {
    const user = open([
      buildCompany(
        'tl;dv',
        1,
        [
          [XMentionGroup.PRAISE, { publishedAt: '2026-11-20T12:00:00.000Z' }],
          [XMentionGroup.PRAISE, { publishedAt: '2026-11-01T12:00:00.000Z' }],
          [XMentionGroup.PRAISE],
        ],
        {
          signals: [
            buildSignal(1, XSignalKind.PRAISE, 'resumo'),
            buildSignal(2, XSignalKind.PRAISE, 'resumo'),
          ],
        },
      ),
    ])
    const first = () => cards('Elogios')[0]

    expect(first()).toHaveTextContent('Mencao 1.')

    await user.selectOptions(select('Ordem'), 'interaction')

    expect(first()).toHaveTextContent('Mencao 2.')

    await user.selectOptions(select('Assunto'), 'resumo')

    expect(cards('Elogios')).toHaveLength(2)
    expect(chapter().getByText('2 de 3 menções')).toBeInTheDocument()
  })

  it('não esconde o destino da prova atrás do filtro nem do corte', async () => {
    const user = open(
      [buildCompany('tl;dv', 1, repeat(12, [XMentionGroup.COMPARISONS, { language: 'en' }]))],
      { proofs: [{ company: 'tl;dv', number: 1 }] },
    )

    await user.selectOptions(select('Idioma'), 'pt')
    await user.click(screen.getByRole('button', { name: 'prova tl;dv 1' }))

    const target = cards('Comparações').find((card) => card.textContent?.includes('Mencao 1.'))

    expect(target).toHaveFocus()
    expect(cards('Comparações')).toHaveLength(12)
    expect(select('Idioma')).toHaveValue('')

    await user.selectOptions(select('Idioma'), 'pt')
    await user.selectOptions(select('Idioma'), '')

    expect(select('Idioma')).toHaveFocus()
  })

  it('foca a menção repetida na empresa certa da prova', async () => {
    const shared: Entry[] = [[XMentionGroup.COMPARISONS]]
    const user = open([buildCompany('tl;dv', 7, shared), buildCompany('Fathom', 7, shared)], {
      proofs: [
        { company: 'tl;dv', number: 7 },
        { company: 'Fathom', number: 7 },
      ],
    })

    await user.click(screen.getByRole('button', { name: 'prova tl;dv 7' }))

    expect(document.activeElement).toHaveTextContent('tl;dv · Tom: Neutra')

    await user.click(screen.getByRole('button', { name: 'prova Fathom 7' }))

    expect(document.activeElement).toHaveTextContent('Fathom · Tom: Neutra')
  })

  it('mostra os selos, os sinais e a evidência do interesse', () => {
    open([
      buildCompany(
        'tl;dv',
        1,
        [
          [
            XMentionGroup.SWITCHES,
            {
              speaker: {
                interest: XSpeakerInterest.AFFILIATE,
                relation: XSpeakerRelation.FORMER_CUSTOMER,
                evidence: 'link com ref',
              },
              brandResponse: {
                status: XBrandResponseStatus.NONE_PUBLIC,
                by: null,
                date: null,
                url: null,
                text: null,
                textPt: null,
              },
              switch: { from: 'tl;dv', to: 'Fathom', reason: null, status: XSwitchStatus.SWITCHED },
            },
          ],
        ],
        { signals: [buildSignal(1, XSignalKind.OBJECTION, 'preço')] },
      ),
    ])
    const [card] = cards('Trocas')

    expect(within(card).getByText('link de afiliado')).toHaveClass('text-attention')
    expect(within(card).getByText(/sem resposta pública até/)).toHaveClass('text-attention')
    expect(within(card).getByText('ex-cliente')).not.toHaveClass('text-attention')
    expect(card).toHaveTextContent('trocou por Fathom')
    expect(card).toHaveTextContent('Sinal do interesse: link com ref')
    expect(card).toHaveTextContent('Objeção · preço')
  
    const signalCard = screen.getByRole('list', { name: 'Sinais' }).closest('li[class]')
    expect(signalCard).toHaveTextContent(/Tom: (Elogio|Crítica|Comparação|Neutra)/)
    expect(screen.getByRole('list', { name: 'Sinais' })).toHaveTextContent('Tipo de sinal: Objeção · preço')
  })

  it('diz que as trocas não foram conferidas, sem mostrar zero', () => {
    open([buildCompany('tl;dv', 1, [[XMentionGroup.PRAISE]])], {
      nullKeys: [buildXCompetitorKey('tl;dv', 'mentions/group/switches')],
    })

    expect(headings()).toContain('Trocas')
    expect(group('Trocas').getByText('Ainda não conferido')).toBeInTheDocument()
    expect(chapter().queryByText(/Trocas \(0\)/)).not.toBeInTheDocument()
  })

  it('mostra uma lista só, por data, quando os indicadores não carregam', () => {
    open([TLDV()], { areIndicatorsFailed: true })

    expect(chapter().getByText(/Não foi possível carregar os grupos/)).toBeInTheDocument()
    expect(headings()).toEqual(['Todas as menções (6)', 'Como a empresa responde'])
    expect(cards('Todas as menções')[0]).toHaveTextContent('Mencao 6.')
  })

  it('diz por empresa o que não foi achado ou não foi lido', () => {
    open([
      buildCompany('tl;dv', 1, []),
      buildCompany('Fathom', 20, [], { stages: buildStages(XStageStatus.NOT_STARTED) }),
      buildCompany('Otter', 40, [[XMentionGroup.PRAISE]], {
        stages: { ...buildStages(XStageStatus.DONE), [XStage.MENTIONS]: XStageStatus.INTERRUPTED },
      }),
    ])

    expect(chapter().getByText('Procuramos e não achamos menções a tl;dv.')).toBeInTheDocument()
    expect(chapter().getByText('Ainda não lido. Vai mostrar menções a Fathom.')).toBeInTheDocument()
    expect(chapter().getByRole('group', { name: 'Otter' })).toHaveTextContent('leitura interrompida')
    expect(cards('Elogios')).toHaveLength(1)
  })

  it('diz no card qual busca falhou quando as outras trouxeram menções', () => {
    const mentionSearches = [
      { purpose: 'switch', query: 'trocar', outcome: 'operator_failed', resultsRead: 0, valid: 0 },
    ] as XCompetitor['mentionSearches']

    open([buildCompany('tl;dv', 1, [[XMentionGroup.PRAISE]], { mentionSearches })])

    expect(chapter().getByRole('group', { name: 'tl;dv' })).toHaveTextContent(
      'A busca de trocas não funcionou. Não dá para dizer que não existe.',
    )
  })
})
