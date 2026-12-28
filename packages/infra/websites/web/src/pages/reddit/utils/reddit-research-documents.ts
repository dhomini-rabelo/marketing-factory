import type { DocumentSummary } from '@/api/models/document'
import { isRedditResearchDocument, REDDIT_DOCUMENT_PREFIX } from '@/layout/utils/reddit-research-documents'

export const REPORT_SLUG = `${REDDIT_DOCUMENT_PREFIX}relatorio`
const PART_SLUG = new RegExp(`^${REDDIT_DOCUMENT_PREFIX}(0\\d)-`)
const APPENDIX_PREFIX = `${REDDIT_DOCUMENT_PREFIX}apendice`

export type ResearchIndex = {
  reportSlug: string
  partSlugs: string[]
  appendices: DocumentSummary[]
  knownSlugs: ReadonlySet<string>
}

export function findPartNumber(slug: string): string | null {
  return PART_SLUG.exec(slug)?.[1] ?? null
}

export function indexResearchDocuments(documents: DocumentSummary[]): ResearchIndex | null {
  const research = documents
    .filter((item) => isRedditResearchDocument(item.slug))
    .sort((first, second) => first.slug.localeCompare(second.slug))
  const hasReport = research.some((item) => item.slug === REPORT_SLUG)
  if (!hasReport) return null

  return {
    reportSlug: REPORT_SLUG,
    partSlugs: research.map((item) => item.slug).filter((slug) => findPartNumber(slug) !== null),
    appendices: research.filter((item) => item.slug.startsWith(APPENDIX_PREFIX)),
    knownSlugs: new Set(research.map((item) => item.slug)),
  }
}
