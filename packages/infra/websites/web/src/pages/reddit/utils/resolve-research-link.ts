import type { ResearchLink } from '@/pages/reddit/utils/research-view'

const EXTERNAL_PATTERN = /^(https?:|mailto:)/i
const DOCUMENT_PATTERN = /^(?:\.\/)?([\w-]+)\.md(?:#.*)?$/i
const SLUG_PREFIX = 'reddit-'

export function resolveResearchLink(url: string, knownSlugs: ReadonlySet<string>): ResearchLink | null {
  if (EXTERNAL_PATTERN.test(url)) return { kind: 'external', href: url }

  const fileName = DOCUMENT_PATTERN.exec(url)?.[1]
  if (!fileName) return null

  const slug = `${SLUG_PREFIX}${fileName.toLowerCase()}`

  return knownSlugs.has(slug) ? { kind: 'document', slug } : null
}
