import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { readListSheet } from './read-list-sheet'
import { readTableSheet } from './read-table-sheet'

export function readSheet(path: string, position: string) {
  const content = readFileSync(path, 'utf8')
  const read = extname(path).toLowerCase() === '.json' ? readListSheet : readTableSheet

  return read(content, position)
}
