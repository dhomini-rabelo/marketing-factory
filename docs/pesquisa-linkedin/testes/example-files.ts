import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import type { JsonRecord } from './check-utils'

export function readExample(name: string): JsonRecord {
  const path = fileURLToPath(new URL(`../exemplo/${name}`, import.meta.url))
  return JSON.parse(readFileSync(path, 'utf8')) as JsonRecord
}
