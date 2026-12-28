import { ResearchName } from '@domain/competitor-analysis'
import type { Database } from './utils/database'
import { findCollectedCodes } from './utils/find-collected-codes'
import type { OriginReading } from './utils/origin-reading'
import { readPostFolder } from './utils/read-post-folder'

type Options = { database: Database; projectId: string; folder: string }

export function readInstagramOrigin({ database, projectId, folder }: Options): OriginReading {
  const collected = findCollectedCodes(database, projectId)
  const items = readPostFolder(folder, 'Instagram').filter(({ itemKey }) => !collected.has(itemKey))

  return { research: ResearchName.INSTAGRAM, items, withheld: 0, withheldCopies: 0, emptyRows: 0 }
}
