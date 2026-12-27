import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import {
  InstagramExternalPage,
  InstagramExternalPageKey,
  InstagramExternalPageRepository,
} from '@domain/competitor-analysis'
import {
  InstagramExternalPageMapper,
  InstagramExternalPageRecord,
} from '@infra/db/repos/instagram-external-page/mapper'

const PAGE_COLUMNS = `
  collection_id AS collectionId, url, read_at AS readAt, data, not_measured AS notMeasured
`

const UPSERT_PAGE = `
  INSERT INTO instagram_external_pages (collection_id, url, read_at, data, not_measured)
  VALUES (@collectionId, @url, @readAt, @data, @notMeasured)
  ON CONFLICT (collection_id, url) DO UPDATE SET
    read_at = excluded.read_at, data = excluded.data, not_measured = excluded.not_measured
`

export class SqliteInstagramExternalPageRepository extends InstagramExternalPageRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async find(key: InstagramExternalPageKey): Promise<InstagramExternalPage | null> {
    const record = this.database
      .prepare(
        `SELECT ${PAGE_COLUMNS} FROM instagram_external_pages WHERE collection_id = ? AND url = ?`,
      )
      .get(key.collectionId.toValue(), key.url) as InstagramExternalPageRecord | undefined

    return record ? InstagramExternalPageMapper.toDomain(record) : null
  }

  async list(collectionId: ID): Promise<InstagramExternalPage[]> {
    const records = this.database
      .prepare(
        `SELECT ${PAGE_COLUMNS} FROM instagram_external_pages WHERE collection_id = ? ORDER BY rowid`,
      )
      .all(collectionId.toValue()) as InstagramExternalPageRecord[]

    return records.map((record) => InstagramExternalPageMapper.toDomain(record))
  }

  async save(page: InstagramExternalPage): Promise<void> {
    this.database.prepare(UPSERT_PAGE).run(InstagramExternalPageMapper.toPersistence(page))
  }
}
