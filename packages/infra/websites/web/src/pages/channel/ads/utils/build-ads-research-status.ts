import type { ChannelAnalysis } from '@/api/models/channel-analysis'
import type { DocumentSummary } from '@/api/models/document'
import type { ResearchStepState } from '@/layout/components/research/research-step-card'
import { ADS_COLLECTION_RATIONALE_PREFIX, ADS_COLLECTION_SLUG } from '@/layout/utils/ads-research-documents'

const COMPLETE_COLLECTION_PREFIX = 'Coleta completa de Anúncios:'

type RecordedAnalysis = Pick<ChannelAnalysis, 'collectedAt' | 'rationale'>

export type AdsResearchStatus = {
  collection: DocumentSummary | null
  collectionState: ResearchStepState
  analysisState: ResearchStepState
  isAnalysisLinked: boolean
  nextStep: 'collection' | 'analysis' | null
}

function getCollectionState(collection: DocumentSummary | null): ResearchStepState {
  if (!collection) return 'not-done'

  return collection.description.startsWith(COMPLETE_COLLECTION_PREFIX) ? 'done' : 'partial'
}

function getAnalysisState(collection: DocumentSummary | null, linked: RecordedAnalysis | null): ResearchStepState {
  if (!collection) return 'blocked'
  if (!linked) return 'not-done'

  return collection.updatedAt > linked.collectedAt ? 'outdated' : 'done'
}

function getNextStep(
  collection: DocumentSummary | null,
  analysisState: ResearchStepState,
): AdsResearchStatus['nextStep'] {
  if (analysisState === 'done') return null

  return collection ? 'analysis' : 'collection'
}

export function buildAdsResearchStatus({
  documents,
  analysis,
}: {
  documents: DocumentSummary[]
  analysis: RecordedAnalysis | null
}): AdsResearchStatus {
  const collection = documents.find((item) => item.slug === ADS_COLLECTION_SLUG) ?? null
  const linked = analysis?.rationale.startsWith(ADS_COLLECTION_RATIONALE_PREFIX) ? analysis : null
  const analysisState = getAnalysisState(collection, linked)

  return {
    collection,
    collectionState: getCollectionState(collection),
    analysisState,
    isAnalysisLinked: linked !== null,
    nextStep: getNextStep(collection, analysisState),
  }
}
