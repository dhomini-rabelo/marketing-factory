import type { MarketChapterId, MarketResearch } from '@/api/models/market-research'
import type { ResearchStepState } from '@/layout/components/research/research-step-card'
import { findChaptersNewerThanSummary } from '@/pages/project-home/utils/find-chapters-newer-than-summary'
import { MARKET_CHAPTER_ORDER } from '@/pages/project-home/utils/market-chapters'

export const RESEARCHED_CHAPTER_IDS = MARKET_CHAPTER_ORDER.filter((chapterId) => chapterId !== 'summary')

export type MarketResearchStatus = {
  missingChapterIds: MarketChapterId[]
  researchState: ResearchStepState
  summaryState: ResearchStepState
  nextStep: 'research' | 'summary' | null
}

type BuildMarketResearchStatusInput = {
  chapters: MarketResearch['chapters'] | null
  unprofiledNames: string[]
}

function getResearchState(missingCount: number, unprofiledCount: number): ResearchStepState {
  if (missingCount === RESEARCHED_CHAPTER_IDS.length) return 'not-done'

  return missingCount > 0 || unprofiledCount > 0 ? 'partial' : 'done'
}

function getSummaryState(chapters: MarketResearch['chapters'] | null, missingCount: number): ResearchStepState {
  if (!chapters || missingCount > 0) return 'blocked'
  if (!chapters.summary) return 'not-done'

  return findChaptersNewerThanSummary(chapters).length > 0 ? 'outdated' : 'done'
}

export function buildMarketResearchStatus({
  chapters,
  unprofiledNames,
}: BuildMarketResearchStatusInput): MarketResearchStatus {
  const missingChapterIds = RESEARCHED_CHAPTER_IDS.filter((chapterId) => !chapters?.[chapterId])
  const researchState = getResearchState(missingChapterIds.length, unprofiledNames.length)
  const summaryState = getSummaryState(chapters, missingChapterIds.length)
  const isResearchPending = researchState !== 'done'
  const isSummaryPending = summaryState === 'not-done' || summaryState === 'outdated'
  const nextSummaryStep = isSummaryPending ? 'summary' : null

  return {
    missingChapterIds,
    researchState,
    summaryState,
    nextStep: isResearchPending ? 'research' : nextSummaryStep,
  }
}
