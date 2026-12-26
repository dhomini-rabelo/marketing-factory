import { TiktokMarket, TiktokQueryStatus, type TiktokQuery, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { describeMissing, isMissing } from '@/pages/channel/tiktok/utils/round-values'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

export enum CollectedPart {
  ADS = 'ads',
  CREATORS = 'creators',
  HASHTAGS = 'hashtags',
  THEMES = 'themes',
  COMPETITOR_ADS = 'competitorAds',
}

export type EmptyRequest =
  | { part: Exclude<CollectedPart, CollectedPart.COMPETITOR_ADS>; market: TiktokMarket }
  | { part: CollectedPart.COMPETITOR_ADS; competitorName: string }

const NOTHING_FOUND = 'procurado, nada encontrado'
const NO_THEMES_ABROAD_QUERY = 'nenhuma consulta do roteiro cobre os temas do exterior'
const NOT_DELIVERED = 'consulta não entregue'
const COMMERCIAL_LIBRARY_BLOCK = 'B'
const OTHER_BRAND_QUERY = 23

const CREATOR_PROFILE_QUERIES: Record<TiktokMarket, number[]> = {
  [TiktokMarket.BRAZIL]: [5, 6, 7, 8, 9, 10, 11, 12],
  [TiktokMarket.ABROAD]: [13, 14, 15, 16],
}

const MARKET_QUERIES: Record<
  Exclude<CollectedPart, CollectedPart.COMPETITOR_ADS>,
  Record<TiktokMarket, number[]>
> = {
  [CollectedPart.CREATORS]: {
    [TiktokMarket.BRAZIL]: [1, 2, ...CREATOR_PROFILE_QUERIES[TiktokMarket.BRAZIL]],
    [TiktokMarket.ABROAD]: [3, 4, ...CREATOR_PROFILE_QUERIES[TiktokMarket.ABROAD]],
  },
  [CollectedPart.ADS]: { [TiktokMarket.BRAZIL]: [24, 25], [TiktokMarket.ABROAD]: [27, 28] },
  [CollectedPart.HASHTAGS]: { [TiktokMarket.BRAZIL]: [26], [TiktokMarket.ABROAD]: [29] },
  [CollectedPart.THEMES]: { [TiktokMarket.BRAZIL]: [30, 31, 32, 33], [TiktokMarket.ABROAD]: [] },
}

function findCompetitorQuery(competitorName: string): number {
  const queries = SCRIPT_BLOCKS.find((block) => block.id === COMMERCIAL_LIBRARY_BLOCK)?.queries ?? []
  const name = competitorName.toLowerCase()
  const brandQuery = queries.find((query) =>
    [query.word, query.fallbackWord].some((word) => word?.toLowerCase() === name),
  )

  return brandQuery?.number ?? OTHER_BRAND_QUERY
}

function listQueryNumbers(request: EmptyRequest): number[] {
  return request.part === CollectedPart.COMPETITOR_ADS
    ? [findCompetitorQuery(request.competitorName)]
    : MARKET_QUERIES[request.part][request.market]
}

function findReason(data: TiktokRoundData, queries: TiktokQuery[], numbers: number[]): string {
  const unseen = queries.find((query) => query.status === TiktokQueryStatus.NOT_SEEN && query.reason)
  const block = SCRIPT_BLOCKS.find((candidate) => candidate.queries.some((query) => numbers.includes(query.number)))
  const blockReason = data.notCollected.find((entry) => entry.item === block?.title)?.reason

  return unseen?.reason ?? blockReason ?? NOT_DELIVERED
}

function isMissingCreatorProfile(data: TiktokRoundData, request: EmptyRequest, queries: TiktokQuery[]): boolean {
  if (request.part !== CollectedPart.CREATORS) return false

  const hasCreators = data.creators.fromTool.some((creator) => creator.market === request.market)
  const hasUnseenProfile = queries.some(
    (query) =>
      query.status === TiktokQueryStatus.NOT_SEEN && CREATOR_PROFILE_QUERIES[request.market].includes(query.number),
  )

  return !hasCreators && hasUnseenProfile
}

function explainThemesAbroad(data: TiktokRoundData): string {
  const themes = data.content.themes[TiktokMarket.ABROAD]

  return describeMissing(isMissing(themes) ? themes : { missing: NO_THEMES_ABROAD_QUERY })
}

export function explainEmpty(data: TiktokRoundData, request: EmptyRequest): string {
  if (request.part === CollectedPart.THEMES && request.market === TiktokMarket.ABROAD) {
    return explainThemesAbroad(data)
  }

  const numbers = listQueryNumbers(request)
  const queries = data.queries.filter((query) => numbers.includes(query.number))
  const hasDoneQuery = queries.some((query) => query.status === TiktokQueryStatus.DONE)

  if (hasDoneQuery && !isMissingCreatorProfile(data, request, queries)) return NOTHING_FOUND

  return describeMissing({ missing: findReason(data, queries, numbers) })
}
