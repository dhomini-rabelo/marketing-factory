import { ResearchName } from '@domain/competitor-analysis'
import type { OriginReading } from './utils/origin-reading'
import { readSheetSet } from './utils/read-sheet-set'
import type { Manifest } from './read-manifest'

export function readRedditOrigin(sets: NonNullable<Manifest['reddit']>): OriginReading {
  const readings = sets.map((set, index) => readSheetSet(set, `Conjunto ${index + 1}`))

  return {
    research: ResearchName.REDDIT,
    items: readings.flatMap(({ items }) => items),
    withheld: 0,
    withheldCopies: 0,
    emptyRows: readings.reduce((total, { emptyRows }) => total + emptyRows, 0),
  }
}
