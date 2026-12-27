import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { InstagramSummary, InstagramSummaryRepository } from '@domain/competitor-analysis'
import {
  InstagramSummaryMapper,
  InstagramSummaryRecord,
} from '@infra/db/repos/instagram-summary/mapper'

const SUMMARY_COLUMNS = `
  collection_id AS collectionId, updated_at AS updatedAt, data
`

const UPSERT_SUMMARY = `
  INSERT INTO instagram_summaries (collection_id, updated_at, data)
  VALUES (@collectionId, @updatedAt, @data)
  ON CONFLICT (collection_id) DO UPDATE SET
    updated_at = excluded.updated_at, data = excluded.data
`

export class SqliteInstagramSummaryRepository extends InstagramSummaryRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async find(collectionId: ID): Promise<InstagramSummary | null> {
    const record = this.database
      .prepare(`SELECT ${SUMMARY_COLUMNS} FROM instagram_summaries WHERE collection_id = ?`)
      .get(collectionId.toValue()) as InstagramSummaryRecord | undefined

    return record ? InstagramSummaryMapper.toDomain(record) : null
  }

  async save(summary: InstagramSummary): Promise<void> {
    this.database.prepare(UPSERT_SUMMARY).run(InstagramSummaryMapper.toPersistence(summary))
  }
}
