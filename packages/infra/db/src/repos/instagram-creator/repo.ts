import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import {
  InstagramCreator,
  InstagramCreatorKey,
  InstagramCreatorRepository,
} from '@domain/competitor-analysis'
import {
  InstagramCreatorMapper,
  InstagramCreatorRecord,
} from '@infra/db/repos/instagram-creator/mapper'

const CREATOR_COLUMNS = `
  collection_id AS collectionId, handle, language, data, not_measured AS notMeasured
`

const UPSERT_CREATOR = `
  INSERT INTO instagram_creators (collection_id, handle, language, data, not_measured)
  VALUES (@collectionId, @handle, @language, @data, @notMeasured)
  ON CONFLICT (collection_id, handle) DO UPDATE SET
    language = excluded.language, data = excluded.data, not_measured = excluded.not_measured
`

export class SqliteInstagramCreatorRepository extends InstagramCreatorRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async find(key: InstagramCreatorKey): Promise<InstagramCreator | null> {
    const record = this.database
      .prepare(
        `SELECT ${CREATOR_COLUMNS} FROM instagram_creators WHERE collection_id = ? AND handle = ?`,
      )
      .get(key.collectionId.toValue(), key.handle) as InstagramCreatorRecord | undefined

    return record ? InstagramCreatorMapper.toDomain(record) : null
  }

  async list(collectionId: ID): Promise<InstagramCreator[]> {
    const records = this.database
      .prepare(
        `SELECT ${CREATOR_COLUMNS} FROM instagram_creators WHERE collection_id = ? ORDER BY rowid`,
      )
      .all(collectionId.toValue()) as InstagramCreatorRecord[]

    return records.map((record) => InstagramCreatorMapper.toDomain(record))
  }

  async save(creator: InstagramCreator): Promise<void> {
    this.database.prepare(UPSERT_CREATOR).run(InstagramCreatorMapper.toPersistence(creator))
  }
}
