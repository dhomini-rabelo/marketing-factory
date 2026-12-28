import type { Database } from './database'
import { ImportRefusal } from './import-refusal'

const ROUND_SEARCHES = `
  SELECT json_extract(search.value, '$.text') AS text
  FROM tiktok_rounds
  LEFT JOIN json_each(tiktok_rounds.data, '$.web.searches') AS search
  WHERE project_id = ?
`

export function findRoundSearches(database: Database, projectId: string) {
  const rows = database.prepare(ROUND_SEARCHES).all(projectId) as { text: string | null }[]

  if (rows.every(({ text }) => text === null)) {
    throw new ImportRefusal('O projeto não tem busca de rodada do TikTok gravada no banco')
  }

  return new Set(rows.map(({ text }) => text?.trim()))
}
