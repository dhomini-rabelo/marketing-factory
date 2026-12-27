import { readFileSync } from 'node:fs'
import type { MarketChapterId, MarketResearchChapters } from '@domain/competitor-analysis'

const EXAMPLE_RESEARCH_URL = new URL('../../../../../docs/pesquisa-mercado/exemplo-cally/', import.meta.url)

export const EXAMPLE_RESEARCHED_AT = '2026-12-24'

export const MARKET_LOAD_ORDER = [
  'market',
  'customers',
  'competitors',
  'summary',
] as const satisfies readonly MarketChapterId[]

export function readMarketChapter<Id extends MarketChapterId>(chapterId: Id) {
  return JSON.parse(
    readFileSync(new URL(`${chapterId}.json`, EXAMPLE_RESEARCH_URL), 'utf8'),
  ) as MarketResearchChapters[Id]
}
