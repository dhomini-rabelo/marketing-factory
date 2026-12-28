import { createHash } from 'node:crypto'
import type { SourceRow } from './source-rows'
import { STATEMENT_KEY_COLUMNS, STATEMENT_KEY_HASH_LENGTH } from './text-material-rules'

export function statementKey(row: SourceRow) {
  const content = STATEMENT_KEY_COLUMNS.map((column) => row[column] ?? '').join('|')
  const hash = createHash('sha256').update(content).digest('hex').slice(0, STATEMENT_KEY_HASH_LENGTH)

  return `statement:${row.video_id}:${hash}`
}
