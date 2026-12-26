import { UNSTATED_MARKET_LABEL } from '@/layout/utils/research/research-labels'

export type ResearchChapterLink = { anchor: string; label: string }

export type ChapterPartLink = { id: string; label: string }

export type ResearchMarket = { key: string; label: string }

export type ResearchMarkets = { home: ResearchMarket; abroad: ResearchMarket }

export type ResearchScope<ChapterId extends string = string> = {
  chapters: Record<ChapterId, ResearchChapterLink>
  markets: ResearchMarkets
  externalChapterLabels?: Record<string, string>
}

export function formatMarket({ home, abroad }: ResearchMarkets, key: string) {
  return [home, abroad].find((market) => market.key === key)?.label ?? UNSTATED_MARKET_LABEL
}
