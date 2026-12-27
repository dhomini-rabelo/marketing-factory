import { describe, expect, it } from 'vitest'

import {
  TiktokMarket,
  TiktokQueryStatus,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { makeTiktokRoundData } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { CollectedPart, explainEmpty, type EmptyRequest } from '@/pages/channel/tiktok/utils/empty-reason'

const NOTHING_FOUND = 'procurado, nada encontrado'

function inBothMarkets(creators: TiktokRoundData['creators']['fromTool']) {
  return creators.flatMap((creator) => Object.values(TiktokMarket).map((market) => ({ ...creator, market })))
}

function makeRound(input: {
  unseen: number[]
  reason?: string | null
  notCollected?: TiktokRoundData['notCollected']
  hasCreators?: boolean
  scriptVersion?: 2
}): TiktokRoundData {
  const base = makeTiktokRoundData({ scriptVersion: input.scriptVersion })
  const reason = input.reason === undefined ? 'a página não carregou' : input.reason

  return makeTiktokRoundData({
    scriptVersion: input.scriptVersion,
    queries: base.queries.map((query) =>
      input.unseen.includes(query.number)
        ? { number: query.number, status: TiktokQueryStatus.NOT_SEEN, reason }
        : query,
    ),
    notCollected: input.notCollected ?? [],
    creators: { ...base.creators, fromTool: input.hasCreators ? inBothMarkets(base.creators.fromTool) : [] },
  })
}

describe('explainEmpty', () => {
  it('says nothing was found when at least one query of the part was done', () => {
    const round = makeRound({ unseen: [24] })

    expect(explainEmpty(round, { part: CollectedPart.ADS, market: TiktokMarket.BRAZIL })).toBe(NOTHING_FOUND)
  })

  it('gives the reason of an unseen query when none was done, for that market only', () => {
    const round = makeRound({ unseen: [27, 28] })

    expect(explainEmpty(round, { part: CollectedPart.ADS, market: TiktokMarket.ABROAD })).toBe(
      'não coletado: a página não carregou',
    )
    expect(explainEmpty(round, { part: CollectedPart.ADS, market: TiktokMarket.BRAZIL })).toBe(NOTHING_FOUND)
  })

  it('falls back to the not collected item named after the script block', () => {
    const round = makeRound({
      unseen: [26],
      reason: null,
      notCollected: [{ item: 'Creative Center', reason: 'sem conta' }],
    })

    expect(explainEmpty(round, { part: CollectedPart.HASHTAGS, market: TiktokMarket.BRAZIL })).toBe(
      'não coletado: sem conta',
    )
  })

  it('says the query was not delivered when the round gives no reason', () => {
    const round = { ...makeRound({ unseen: [] }), queries: [] }

    expect(explainEmpty(round, { part: CollectedPart.THEMES, market: TiktokMarket.BRAZIL })).toBe(
      'não coletado: consulta não entregue',
    )
  })

  it('does not repeat a prefix the reason already has', () => {
    const round = makeRound({ unseen: [29], reason: 'não coletado: sem conta' })

    expect(explainEmpty(round, { part: CollectedPart.HASHTAGS, market: TiktokMarket.ABROAD })).toBe(
      'não coletado: sem conta',
    )
  })

  it('reads the themes abroad from the reason stored with them, as no query covers them', () => {
    const base = makeTiktokRoundData()
    const round = makeTiktokRoundData({
      content: {
        ...base.content,
        themes: { brazil: [], abroad: { missing: 'o país não pôde ser escolhido' } },
      },
    })

    expect(explainEmpty(round, { part: CollectedPart.THEMES, market: TiktokMarket.ABROAD })).toBe(
      'não coletado: o país não pôde ser escolhido',
    )
    expect(explainEmpty(base, { part: CollectedPart.THEMES, market: TiktokMarket.ABROAD })).toBe(
      'não coletado: nenhuma consulta do roteiro cobre os temas do exterior',
    )
  })

  it('says creators were not collected when a profile went unseen and no creator was recorded', () => {
    const request = { part: CollectedPart.CREATORS, market: TiktokMarket.BRAZIL } as const

    expect(explainEmpty(makeRound({ unseen: [7] }), request)).toBe('não coletado: a página não carregou')
    expect(explainEmpty(makeRound({ unseen: [7], hasCreators: true }), request)).toBe(NOTHING_FOUND)
    expect(explainEmpty(makeRound({ unseen: [] }), request)).toBe(NOTHING_FOUND)
  })

  it('says creators were not collected without the advertiser account', () => {
    const round = makeRound({
      unseen: Array.from({ length: 16 }, (_, offset) => offset + 1),
      reason: 'sem conta de anunciante',
    })

    expect(explainEmpty(round, { part: CollectedPart.CREATORS, market: TiktokMarket.ABROAD })).toBe(
      'não coletado: sem conta de anunciante',
    )
  })
})

const ALL_ITEMS = Array.from({ length: 51 }, (_, offset) => offset + 1)
const CREATOR_ITEMS = [37, 38, 39, 40, 41, 42, 43, 44]
const THEME_ITEMS = [47, 48, 49, 50]
const NO_SCRIPT_ITEM = 'não coletado: nenhum item do roteiro cobre esta parte'

describe('explainEmpty on a round of script version 2', () => {
  it.each<[string, EmptyRequest, number[], string]>([
    ['ads in Brazil', { part: CollectedPart.ADS, market: TiktokMarket.BRAZIL }, [45], 'Anúncios do Brasil e dos EUA'],
    ['ads abroad', { part: CollectedPart.ADS, market: TiktokMarket.ABROAD }, [46], 'Anúncios do Brasil e dos EUA'],
    [
      'themes in Brazil',
      { part: CollectedPart.THEMES, market: TiktokMarket.BRAZIL },
      THEME_ITEMS,
      'Temas buscados no Brasil',
    ],
    ['ads of tl;dv', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'TL;DV' }, [51], 'Anúncios da tl;dv'],
    [
      'creators of Brazil',
      { part: CollectedPart.CREATORS, market: TiktokMarket.BRAZIL },
      CREATOR_ITEMS,
      'Perfis de criadores',
    ],
    [
      'creators abroad',
      { part: CollectedPart.CREATORS, market: TiktokMarket.ABROAD },
      CREATOR_ITEMS,
      'Perfis de criadores',
    ],
  ])('reads the %s from its own items and block', (_, request, items, blockTitle) => {
    const others = ALL_ITEMS.filter((item) => !items.includes(item))
    const notCollected = [{ item: blockTitle, reason: 'sem conta' }]

    expect(explainEmpty(makeRound({ scriptVersion: 2, unseen: items }), request)).toBe(
      'não coletado: a página não carregou',
    )
    expect(explainEmpty(makeRound({ scriptVersion: 2, unseen: others }), request)).toBe(NOTHING_FOUND)
    expect(explainEmpty(makeRound({ scriptVersion: 2, unseen: items, reason: null, notCollected }), request)).toBe(
      'não coletado: sem conta',
    )
  })

  it('says creators were not collected when one profile went unseen and no creator was recorded', () => {
    const request = { part: CollectedPart.CREATORS, market: TiktokMarket.BRAZIL } as const

    expect(explainEmpty(makeRound({ scriptVersion: 2, unseen: [40] }), request)).toBe(
      'não coletado: a página não carregou',
    )
    expect(explainEmpty(makeRound({ scriptVersion: 2, unseen: [40], hasCreators: true }), request)).toBe(NOTHING_FOUND)
  })

  it.each<[string, EmptyRequest]>([
    ['hashtags of Brazil', { part: CollectedPart.HASHTAGS, market: TiktokMarket.BRAZIL }],
    ['hashtags abroad', { part: CollectedPart.HASHTAGS, market: TiktokMarket.ABROAD }],
    ['ads of a brand other than tl;dv', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'Fireflies' }],
    ['ads of a brand no script names', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'Another brand' }],
  ])('says no item of the script covers the %s', (_, request) => {
    expect(explainEmpty(makeRound({ scriptVersion: 2, unseen: [] }), request)).toBe(NO_SCRIPT_ITEM)
    expect(explainEmpty(makeRound({ scriptVersion: 2, unseen: ALL_ITEMS }), request)).toBe(NO_SCRIPT_ITEM)
  })

  it('reads an old, a new and an old round in sequence without mixing their scripts', () => {
    const request = { part: CollectedPart.ADS, market: TiktokMarket.BRAZIL } as const
    const old = makeRound({ unseen: [24, 25], reason: 'sem conta' })
    const recent = makeRound({ scriptVersion: 2, unseen: [45] })

    expect(explainEmpty(old, request)).toBe('não coletado: sem conta')
    expect(explainEmpty(recent, request)).toBe('não coletado: a página não carregou')
    expect(explainEmpty(old, request)).toBe('não coletado: sem conta')
  })
})

const FIRST_SCRIPT_ITEMS = Array.from({ length: 33 }, (_, offset) => offset + 1)

describe('explainEmpty on a round without script version', () => {
  it.each<[string, EmptyRequest, number[], string]>([
    ['ads in Brazil', { part: CollectedPart.ADS, market: TiktokMarket.BRAZIL }, [24, 25], 'Creative Center'],
    ['ads abroad', { part: CollectedPart.ADS, market: TiktokMarket.ABROAD }, [27, 28], 'Creative Center'],
    [
      'creators of Brazil',
      { part: CollectedPart.CREATORS, market: TiktokMarket.BRAZIL },
      [1, 2, 5, 6, 7, 8, 9, 10, 11, 12],
      'TikTok One',
    ],
    [
      'creators abroad',
      { part: CollectedPart.CREATORS, market: TiktokMarket.ABROAD },
      [3, 4, 13, 14, 15, 16],
      'TikTok One',
    ],
    ['hashtags of Brazil', { part: CollectedPart.HASHTAGS, market: TiktokMarket.BRAZIL }, [26], 'Creative Center'],
    ['hashtags abroad', { part: CollectedPart.HASHTAGS, market: TiktokMarket.ABROAD }, [29], 'Creative Center'],
    [
      'themes in Brazil',
      { part: CollectedPart.THEMES, market: TiktokMarket.BRAZIL },
      [30, 31, 32, 33],
      'Creator Search Insights',
    ],
    ['ads of tl;dv', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'tl;dv' }, [17], 'Biblioteca Comercial'],
    ['ads of tldv', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'tldv' }, [17], 'Biblioteca Comercial'],
    [
      'ads of fireflies.ai',
      { part: CollectedPart.COMPETITOR_ADS, competitorName: 'fireflies.ai' },
      [18],
      'Biblioteca Comercial',
    ],
    [
      'ads of Fireflies',
      { part: CollectedPart.COMPETITOR_ADS, competitorName: 'Fireflies' },
      [18],
      'Biblioteca Comercial',
    ],
    ['ads of Otter', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'Otter' }, [19], 'Biblioteca Comercial'],
    ['ads of Fathom', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'Fathom' }, [20], 'Biblioteca Comercial'],
    ['ads of MeetGeek', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'MeetGeek' }, [21], 'Biblioteca Comercial'],
    ['ads of Tactiq', { part: CollectedPart.COMPETITOR_ADS, competitorName: 'Tactiq' }, [22], 'Biblioteca Comercial'],
    [
      'ads of a brand the script does not name',
      { part: CollectedPart.COMPETITOR_ADS, competitorName: 'Another brand' },
      [23],
      'Biblioteca Comercial',
    ],
  ])('reads the %s from its own items and block', (_, request, items, blockTitle) => {
    const others = FIRST_SCRIPT_ITEMS.filter((item) => !items.includes(item))
    const notCollected = [{ item: blockTitle, reason: 'sem conta' }]
    const answersWithOneItemDone = items.map((done) =>
      explainEmpty(makeRound({ unseen: items.filter((item) => item !== done), hasCreators: true }), request),
    )

    expect(explainEmpty(makeRound({ unseen: items }), request)).toBe('não coletado: a página não carregou')
    expect(explainEmpty(makeRound({ unseen: others }), request)).toBe(NOTHING_FOUND)
    expect(explainEmpty(makeRound({ unseen: items, reason: null, notCollected }), request)).toBe(
      'não coletado: sem conta',
    )
    expect(answersWithOneItemDone).toEqual(items.map(() => NOTHING_FOUND))
  })
})
