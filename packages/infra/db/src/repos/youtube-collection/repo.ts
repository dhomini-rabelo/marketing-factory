import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { YoutubeCollection, YoutubeCollectionRepository } from '@domain/competitor-analysis'
import {
  YoutubeCollectionMapper,
  YoutubeCollectionRecord,
} from '@infra/db/repos/youtube-collection/mapper'

const COLLECTION_COLUMNS = 'id, project_id AS projectId, collected_at AS collectedAt, data'

export class SqliteYoutubeCollectionRepository extends YoutubeCollectionRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async replaceForProject(
    collection: YoutubeCollection,
  ): Promise<{ collection: YoutubeCollection; wasCreated: boolean }> {
    const record = YoutubeCollectionMapper.toPersistence(collection)
    const replace = this.database.transaction(() => {
      const existing = this.findRecord(record.projectId)

      this.database
        .prepare(
          `INSERT INTO youtube_collections (project_id, id, collected_at, data)
           VALUES (@projectId, @id, @collectedAt, @data)
           ON CONFLICT (project_id) DO UPDATE SET
             collected_at = excluded.collected_at,
             data = excluded.data`,
        )
        .run(record)

      const saved = this.findRecord(record.projectId) as YoutubeCollectionRecord

      return { collection: YoutubeCollectionMapper.toDomain(saved), wasCreated: existing === undefined }
    })

    return replace.immediate()
  }

  async findByProject(projectId: ID): Promise<YoutubeCollection | null> {
    const record = this.findRecord(projectId.toValue())

    return record ? YoutubeCollectionMapper.toDomain(record) : null
  }

  private findRecord(projectId: string): YoutubeCollectionRecord | undefined {
    return this.database
      .prepare(`SELECT ${COLLECTION_COLUMNS} FROM youtube_collections WHERE project_id = ?`)
      .get(projectId) as YoutubeCollectionRecord | undefined
  }
}
