import type { Database } from './database'
import { ImportRefusal } from './import-refusal'

const SAVED_PAGE_ADDRESSES = `
  SELECT json_extract(data, '$.pageUrl') AS address FROM linkedin_competitors
  WHERE project_id = ?
`
const PAGE_SLUG = /\/company\/([^/?#]+)/

function toPageSlug(address: string) {
  return PAGE_SLUG.exec(address)?.[1]?.toLowerCase()
}

export function findSavedPageSlugs(database: Database, projectId: string) {
  const rows = database.prepare(SAVED_PAGE_ADDRESSES).all(projectId) as { address: string | null }[]

  if (rows.length === 0) {
    throw new ImportRefusal('O projeto não tem concorrentes do LinkedIn gravados no banco')
  }

  return new Set(rows.map(({ address }) => toPageSlug(address ?? '')))
}
