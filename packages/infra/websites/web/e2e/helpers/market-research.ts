import { expect, type APIRequestContext } from '@playwright/test'
import { API_URL } from '@e2e/helpers/project-api'
import type { MarketChapterId, MarketCompetitorsChapter } from '../../src/api/models/market-research'
import {
  COMPETITORS_CHAPTER,
  CUSTOMERS_CHAPTER,
  MARKET_CHAPTER,
  PORTUGAL,
  SUMMARY_CHAPTER,
} from '../../src/pages/project-home/__tests__/utils/market-research-fixture'

const HTTP_CREATED = 201
const RESEARCHED_AT = '2026-12-24'

export const CLINIC_COMPETITOR_NAMES = ['AgendaJá', 'Calendly']

const COMPETITORS_WITH_EVERY_PROFILE: MarketCompetitorsChapter = {
  ...COMPETITORS_CHAPTER,
  profiles: CLINIC_COMPETITOR_NAMES.map((brand) => ({ ...COMPETITORS_CHAPTER.profiles[0]!, brand })),
}

export const CLINIC_CHAPTERS = {
  market: MARKET_CHAPTER,
  customers: CUSTOMERS_CHAPTER,
  competitors: COMPETITORS_WITH_EVERY_PROFILE,
  summary: SUMMARY_CHAPTER,
}

export async function saveMarketChapterViaApi(
  request: APIRequestContext,
  projectId: string,
  chapterId: MarketChapterId,
): Promise<void> {
  const response = await request.put(`${API_URL}/projects/${projectId}/market-research/chapters/${chapterId}`, {
    data: { researchedAt: RESEARCHED_AT, homeMarket: PORTUGAL, data: CLINIC_CHAPTERS[chapterId] },
  })
  expect(response.status(), await response.text()).toBe(HTTP_CREATED)
}
