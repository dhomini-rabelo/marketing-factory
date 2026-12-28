import { COLUMN_LABELS } from './column-labels'
import type { SourceRow } from './source-rows'

export function toDetails(rows: SourceRow[]) {
  return rows.flatMap((row) =>
    Object.entries(row).map(([column, value]) => ({ label: COLUMN_LABELS[column] ?? column, value })),
  )
}
