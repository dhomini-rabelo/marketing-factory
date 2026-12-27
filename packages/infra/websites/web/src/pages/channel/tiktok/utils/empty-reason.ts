import { TiktokMarket, TiktokQueryStatus, type TiktokQuery, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { getRoundScript, type RoundScript } from '@/pages/channel/tiktok/utils/round-script'
import { describeMissing, isMissing } from '@/pages/channel/tiktok/utils/round-values'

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
const NO_SCRIPT_ITEM = 'nenhum item do roteiro cobre esta parte'

function findCompetitorQuery(script: RoundScript, competitorName: string): number | null {
  const name = competitorName.toLowerCase()
  const brandQuery = script.competitorQueries.find((query) =>
    query.names.some((candidate) => candidate.toLowerCase() === name),
  )

  return brandQuery?.number ?? script.otherCompetitorQuery
}

function listQueryNumbers(script: RoundScript, request: EmptyRequest): number[] {
  if (request.part !== CollectedPart.COMPETITOR_ADS) return script.marketQueries[request.part][request.market]

  const number = findCompetitorQuery(script, request.competitorName)

  return number === null ? [] : [number]
}

function findReason(data: TiktokRoundData, script: RoundScript, queries: TiktokQuery[], numbers: number[]): string {
  if (numbers.length === 0) return NO_SCRIPT_ITEM

  const unseen = queries.find((query) => query.status === TiktokQueryStatus.NOT_SEEN && query.reason)
  const block = script.blocks.find(({ first, last }) => numbers.some((number) => number >= first && number <= last))
  const blockReason = data.notCollected.find((entry) => entry.item === block?.title)?.reason

  return unseen?.reason ?? blockReason ?? NOT_DELIVERED
}

function isMissingCreatorProfile(
  data: TiktokRoundData,
  script: RoundScript,
  request: EmptyRequest,
  queries: TiktokQuery[],
): boolean {
  if (request.part !== CollectedPart.CREATORS) return false

  const hasCreators = data.creators.fromTool.some((creator) => creator.market === request.market)
  const hasUnseenProfile = queries.some(
    (query) =>
      query.status === TiktokQueryStatus.NOT_SEEN && script.creatorProfiles[request.market].includes(query.number),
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

  const script = getRoundScript(data)
  const numbers = listQueryNumbers(script, request)
  const queries = data.queries.filter((query) => numbers.includes(query.number))
  const hasDoneQuery = queries.some((query) => query.status === TiktokQueryStatus.DONE)

  if (hasDoneQuery && !isMissingCreatorProfile(data, script, request, queries)) return NOTHING_FOUND

  return describeMissing({ missing: findReason(data, script, queries, numbers) })
}
