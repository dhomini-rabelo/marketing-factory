import type { DocumentSummary } from '@/api/models/document'
import type { ResearchStepState } from '@/layout/components/research/research-step-card'
import { REDDIT_DOCUMENT_PREFIX } from '@/layout/utils/reddit-research-documents'
import { REPORT_SLUG } from '@/pages/reddit/utils/reddit-research-documents'

const COLLECTION_SLUG = `${REDDIT_DOCUMENT_PREFIX}apendice-coleta`
const COMPLETE_COLLECTION_PREFIX = 'Coleta completa do Reddit:'

export type RedditResearchStatus = {
  collection: DocumentSummary | null
  collectionState: ResearchStepState
  analysisState: ResearchStepState
  nextStep: 'collection' | 'analysis' | null
}

function getCollectionState(collection: DocumentSummary | null, report: DocumentSummary | null): ResearchStepState {
  if (!collection) return report ? 'done' : 'not-done'

  return collection.description.startsWith(COMPLETE_COLLECTION_PREFIX) ? 'done' : 'partial'
}

function getAnalysisState(collection: DocumentSummary | null, report: DocumentSummary | null): ResearchStepState {
  if (!report) return collection ? 'not-done' : 'blocked'

  return collection && collection.updatedAt > report.updatedAt ? 'outdated' : 'done'
}

function getNextStep(
  collection: DocumentSummary | null,
  analysisState: ResearchStepState,
): RedditResearchStatus['nextStep'] {
  if (analysisState === 'done') return null

  return collection ? 'analysis' : 'collection'
}

export function buildRedditResearchStatus(documents: DocumentSummary[]): RedditResearchStatus {
  const collection = documents.find((item) => item.slug === COLLECTION_SLUG) ?? null
  const report = documents.find((item) => item.slug === REPORT_SLUG) ?? null
  const analysisState = getAnalysisState(collection, report)

  return {
    collection,
    collectionState: getCollectionState(collection, report),
    analysisState,
    nextStep: getNextStep(collection, analysisState),
  }
}
