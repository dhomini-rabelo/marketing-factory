import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { InstagramCollection, InstagramCollectionRepository } from '@domain/competitor-analysis'
import {
  InstagramCollectionMapper,
  InstagramCollectionRecord,
} from '@infra/db/repos/instagram-collection/mapper'

const COLLECTION_COLUMNS = `
  id, project_id AS projectId, started_at AS startedAt,
  step_one_started_at AS stepOneStartedAt, opened_by AS openedBy, created_at AS createdAt
`

export class SqliteInstagramCollectionRepository extends InstagramCollectionRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async createCollection(collection: InstagramCollection): Promise<InstagramCollection> {
    this.database
      .prepare(
        `INSERT INTO instagram_collections
           (id, project_id, started_at, step_one_started_at, opened_by, created_at)
         VALUES (@id, @projectId, @startedAt, @stepOneStartedAt, @openedBy, @createdAt)`,
      )
      .run(InstagramCollectionMapper.toPersistence(collection))

    return collection
  }

  async findCollection(input: {
    projectId: ID
    collectionId?: ID
  }): Promise<InstagramCollection | null> {
    const projectId = input.projectId.toValue()
    const record = input.collectionId
      ? this.database
          .prepare(
            `SELECT ${COLLECTION_COLUMNS} FROM instagram_collections
             WHERE project_id = ? AND id = ?`,
          )
          .get(projectId, input.collectionId.toValue())
      : this.database
          .prepare(
            `SELECT ${COLLECTION_COLUMNS} FROM instagram_collections WHERE project_id = ?
             ORDER BY started_at DESC, created_at DESC, rowid DESC LIMIT 1`,
          )
          .get(projectId)

    return record ? InstagramCollectionMapper.toDomain(record as InstagramCollectionRecord) : null
  }

  async listCollections(projectId: ID): Promise<InstagramCollection[]> {
    const records = this.database
      .prepare(
        `SELECT ${COLLECTION_COLUMNS} FROM instagram_collections WHERE project_id = ?
         ORDER BY started_at, created_at, rowid`,
      )
      .all(projectId.toValue()) as InstagramCollectionRecord[]

    return records.map((record) => InstagramCollectionMapper.toDomain(record))
  }
}
