import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import {
  InstagramCommentReading,
  InstagramCommentReadingKey,
  InstagramCommentReadingRepository,
} from '@domain/competitor-analysis'
import {
  InstagramCommentReadingMapper,
  InstagramCommentReadingRecord,
} from '@infra/db/repos/instagram-comment-reading/mapper'

const READING_COLUMNS = `
  collection_id AS collectionId, code, read_at AS readAt, data, not_measured AS notMeasured
`

const UPSERT_READING = `
  INSERT INTO instagram_comment_readings (collection_id, code, read_at, data, not_measured)
  VALUES (@collectionId, @code, @readAt, @data, @notMeasured)
  ON CONFLICT (collection_id, code) DO UPDATE SET
    read_at = excluded.read_at, data = excluded.data, not_measured = excluded.not_measured
`

export class SqliteInstagramCommentReadingRepository extends InstagramCommentReadingRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async find(key: InstagramCommentReadingKey): Promise<InstagramCommentReading | null> {
    const record = this.database
      .prepare(
        `SELECT ${READING_COLUMNS} FROM instagram_comment_readings WHERE collection_id = ? AND code = ?`,
      )
      .get(key.collectionId.toValue(), key.code) as InstagramCommentReadingRecord | undefined

    return record ? InstagramCommentReadingMapper.toDomain(record) : null
  }

  async list(collectionId: ID): Promise<InstagramCommentReading[]> {
    const records = this.database
      .prepare(
        `SELECT ${READING_COLUMNS} FROM instagram_comment_readings WHERE collection_id = ? ORDER BY rowid`,
      )
      .all(collectionId.toValue()) as InstagramCommentReadingRecord[]

    return records.map((record) => InstagramCommentReadingMapper.toDomain(record))
  }

  async save(reading: InstagramCommentReading): Promise<void> {
    this.database.prepare(UPSERT_READING).run(InstagramCommentReadingMapper.toPersistence(reading))
  }
}
