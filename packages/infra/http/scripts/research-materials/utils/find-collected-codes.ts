import type { Database } from './database'
import { ImportRefusal } from './import-refusal'

const COLLECTED_CODES = `
  SELECT code FROM instagram_posts
  WHERE collection_id IN (SELECT id FROM instagram_collections WHERE project_id = ?)
`

export function findCollectedCodes(database: Database, projectId: string) {
  const rows = database.prepare(COLLECTED_CODES).all(projectId) as { code: string }[]

  if (rows.length === 0) {
    throw new ImportRefusal('O projeto não tem posts do Instagram gravados no banco')
  }

  return new Set(rows.map(({ code }) => code))
}
