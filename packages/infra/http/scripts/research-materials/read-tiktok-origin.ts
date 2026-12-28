import { ResearchName } from '@domain/competitor-analysis'
import type { Database } from './utils/database'
import { findRoundSearches } from './utils/find-round-searches'
import type { OriginReading } from './utils/origin-reading'
import { readSearchList } from './utils/read-search-list'

type Options = { database: Database; projectId: string; path: string }

export function readTiktokOrigin({ database, projectId, path }: Options): OriginReading {
  const saved = findRoundSearches(database, projectId)
  const items = readSearchList(path, 'TikTok').filter(({ itemKey }) => !saved.has(itemKey))

  return { research: ResearchName.TIKTOK, items, withheld: 0, withheldCopies: 0, emptyRows: 0 }
}
