import { ResearchName } from '@domain/competitor-analysis'
import type { Database } from './utils/database'
import { findSavedPageSlugs } from './utils/find-saved-page-slugs'
import type { OriginReading } from './utils/origin-reading'
import { readPageList } from './utils/read-page-list'

type Options = { database: Database; projectId: string; path: string }

export function readLinkedinOrigin({ database, projectId, path }: Options): OriginReading {
  const saved = findSavedPageSlugs(database, projectId)
  const pages = readPageList({ path, position: 'LinkedIn', projectId })
  const items = pages.filter(({ itemKey }) => !saved.has(itemKey.toLowerCase()))
  const alreadyCollected = pages.length - items.length

  return {
    research: ResearchName.LINKEDIN,
    items,
    withheld: 0,
    withheldCopies: 0,
    emptyRows: 0,
    alreadyCollected,
  }
}
