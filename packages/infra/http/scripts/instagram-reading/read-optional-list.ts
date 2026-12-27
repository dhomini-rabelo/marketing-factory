import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function readOptionalList<Item>(folderPath: string, fileName: string): Item[] | null {
  const path = join(folderPath, fileName)

  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as Item[]) : null
}
