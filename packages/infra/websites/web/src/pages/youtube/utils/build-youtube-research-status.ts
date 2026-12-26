import type { YoutubeCollection } from '@/api/models/youtube-collection'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import type { ResearchStepState } from '@/layout/components/research/research-step-card'

export type YoutubeResearchStatus = {
  collectionState: ResearchStepState
  analysisState: ResearchStepState
  nextStep: 'collection' | 'analysis' | null
  missingFromCollection: string[]
  missingFromResearch: string[]
}

type BuildYoutubeResearchStatusInput = {
  collection: YoutubeCollection | null
  research: YoutubeResearch | null
  approvedCompetitorNames: string[]
}

type MissingNames = Pick<YoutubeResearchStatus, 'missingFromCollection' | 'missingFromResearch'>

function normalizeName(name: string) {
  return name.trim().toLowerCase()
}

function findMissingNames(approvedNames: string[], covered: { name: string }[] | undefined) {
  if (!covered) return []

  const coveredNames = new Set(covered.map((competitor) => normalizeName(competitor.name)))

  return approvedNames.filter((name) => !coveredNames.has(normalizeName(name)))
}

function getCollectionState(input: BuildYoutubeResearchStatusInput, missing: MissingNames): ResearchStepState {
  const { collection, research } = input

  if (!collection && !research) return 'not-done'
  if (!collection) return missing.missingFromResearch.length > 0 ? 'partial' : 'done'

  return collection.status !== 'complete' || missing.missingFromCollection.length > 0 ? 'partial' : 'done'
}

function getAnalysisState(input: BuildYoutubeResearchStatusInput, missing: MissingNames): ResearchStepState {
  const { collection, research } = input

  if (!research) return collection ? 'not-done' : 'blocked'
  if (collection && collection.collectedAt > research.collectedAt) return 'outdated'

  return missing.missingFromResearch.length > 0 ? 'partial' : 'done'
}

function getNextStep(
  input: BuildYoutubeResearchStatusInput,
  missing: MissingNames,
  analysisState: ResearchStepState,
): YoutubeResearchStatus['nextStep'] {
  const { collection, research } = input

  if (!collection && !research) return 'collection'
  if (analysisState === 'not-done' || analysisState === 'outdated') return 'analysis'

  const uncollected = collection ? missing.missingFromCollection : missing.missingFromResearch
  if (uncollected.length > 0) return collection?.status === 'blocked' ? null : 'collection'

  return analysisState === 'partial' ? 'analysis' : null
}

export function buildYoutubeResearchStatus(input: BuildYoutubeResearchStatusInput): YoutubeResearchStatus {
  const missing = {
    missingFromCollection: findMissingNames(input.approvedCompetitorNames, input.collection?.competitors),
    missingFromResearch: findMissingNames(input.approvedCompetitorNames, input.research?.competitors),
  }
  const analysisState = getAnalysisState(input, missing)

  return {
    ...missing,
    analysisState,
    collectionState: getCollectionState(input, missing),
    nextStep: getNextStep(input, missing, analysisState),
  }
}
