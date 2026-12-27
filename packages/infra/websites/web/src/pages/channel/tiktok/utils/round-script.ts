import { TiktokMarket, type TiktokRoundData } from '@/api/models/tiktok-round-data'

type MarketQueries = Record<TiktokMarket, number[]>

export type RoundScript = {
  blocks: { title: string; first: number; last: number }[]
  marketQueries: Record<'ads' | 'creators' | 'hashtags' | 'themes', MarketQueries>
  creatorProfiles: MarketQueries
  competitorQueries: { names: string[]; number: number }[]
  otherCompetitorQuery: number | null
  brazilCreatorSearches: number[]
}

export function listNumbers(first: number, last: number): number[] {
  return Array.from({ length: last - first + 1 }, (_, offset) => first + offset)
}

function toMarketQueries(brazil: number[], abroad: number[]): MarketQueries {
  return { [TiktokMarket.BRAZIL]: brazil, [TiktokMarket.ABROAD]: abroad }
}

const FIRST_SCRIPT: RoundScript = {
  blocks: [
    { title: 'TikTok One', first: 1, last: 16 },
    { title: 'Biblioteca Comercial', first: 17, last: 23 },
    { title: 'Creative Center', first: 24, last: 29 },
    { title: 'Creator Search Insights', first: 30, last: 33 },
  ],
  marketQueries: {
    ads: toMarketQueries([24, 25], [27, 28]),
    creators: toMarketQueries([1, 2, ...listNumbers(5, 12)], [3, 4, ...listNumbers(13, 16)]),
    hashtags: toMarketQueries([26], [29]),
    themes: toMarketQueries(listNumbers(30, 33), []),
  },
  creatorProfiles: toMarketQueries(listNumbers(5, 12), listNumbers(13, 16)),
  competitorQueries: [
    { names: ['tl;dv', 'tldv'], number: 17 },
    { names: ['Fireflies.ai', 'Fireflies'], number: 18 },
    { names: ['Otter.ai', 'Otter'], number: 19 },
    { names: ['Fathom'], number: 20 },
    { names: ['MeetGeek'], number: 21 },
    { names: ['Tactiq'], number: 22 },
  ],
  otherCompetitorQuery: 23,
  brazilCreatorSearches: [1, 2, ...listNumbers(5, 12)],
}

const SECOND_SCRIPT: RoundScript = {
  blocks: [
    { title: 'Perfis das marcas', first: 1, last: 6 },
    { title: 'Buscas de marca', first: 7, last: 18 },
    { title: 'Buscas da categoria', first: 19, last: 24 },
    { title: 'Vídeos por dentro', first: 25, last: 36 },
    { title: 'Perfis de criadores', first: 37, last: 44 },
    { title: 'Anúncios do Brasil e dos EUA', first: 45, last: 46 },
    { title: 'Temas buscados no Brasil', first: 47, last: 50 },
    { title: 'Anúncios da tl;dv', first: 51, last: 51 },
  ],
  marketQueries: {
    ads: toMarketQueries([45], [46]),
    creators: toMarketQueries(listNumbers(37, 44), listNumbers(37, 44)),
    hashtags: toMarketQueries([], []),
    themes: toMarketQueries(listNumbers(47, 50), []),
  },
  creatorProfiles: toMarketQueries(listNumbers(37, 44), listNumbers(37, 44)),
  competitorQueries: [{ names: ['tl;dv', 'tldv'], number: 51 }],
  otherCompetitorQuery: null,
  brazilCreatorSearches: [],
}

export function getRoundScript(data: Pick<TiktokRoundData, 'scriptVersion'>): RoundScript {
  return data.scriptVersion === 2 ? SECOND_SCRIPT : FIRST_SCRIPT
}
