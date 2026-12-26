import { describe, expect, it } from 'vitest'

import {
  TiktokMarket,
  TiktokQueryStatus,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { makeTiktokRoundData } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { CollectedPart, explainEmpty } from '@/pages/channel/tiktok/utils/empty-reason'

const NOTHING_FOUND = 'procurado, nada encontrado'

function makeRound(input: {
  unseen: number[]
  reason?: string | null
  notCollected?: TiktokRoundData['notCollected']
  hasCreators?: boolean
}): TiktokRoundData {
  const base = makeTiktokRoundData()
  const reason = input.reason === undefined ? 'a página não carregou' : input.reason

  return makeTiktokRoundData({
    queries: base.queries.map((query) =>
      input.unseen.includes(query.number)
        ? { number: query.number, status: TiktokQueryStatus.NOT_SEEN, reason }
        : query,
    ),
    notCollected: input.notCollected ?? [],
    creators: { ...base.creators, fromTool: input.hasCreators ? base.creators.fromTool : [] },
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

  it.each([
    ['Tactiq', 22],
    ['tl;dv', 17],
    ['fireflies.ai', 18],
    ['Fireflies', 18],
    ['Otter', 19],
    ['Another brand', 23],
  ])('looks up the commercial library query of %s', (competitorName, queryNumber) => {
    const round = makeRound({ unseen: [queryNumber] })
    const request = { part: CollectedPart.COMPETITOR_ADS, competitorName } as const

    expect(explainEmpty(round, request)).toBe('não coletado: a página não carregou')
    expect(explainEmpty(makeRound({ unseen: [] }), request)).toBe(NOTHING_FOUND)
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
