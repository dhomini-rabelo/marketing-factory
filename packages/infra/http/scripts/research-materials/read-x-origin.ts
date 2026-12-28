import { ResearchName } from '@domain/competitor-analysis'
import type { OriginReading } from './utils/origin-reading'
import { readPostSet } from './utils/read-post-set'

export function readXOrigin(path: string): OriginReading {
  const { items, emptyRows, repeatedRows } = readPostSet(path, 'X')

  return { research: ResearchName.X, items, withheld: 0, withheldCopies: 0, emptyRows, repeatedRows }
}
