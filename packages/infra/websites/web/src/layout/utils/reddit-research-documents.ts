export const REDDIT_DOCUMENT_PREFIX = 'reddit-'

export function isRedditResearchDocument(slug: string): boolean {
  return slug.startsWith(REDDIT_DOCUMENT_PREFIX)
}
