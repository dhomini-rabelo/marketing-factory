import type { Database } from 'better-sqlite3'
import { DangerErrors, DomainError, ID } from '@domain/base'
import { PostImage, PostImageKey, PostImageRepository, PostImageSummary } from '@domain/projects'
import {
  PostImageMapper,
  PostImageRecord,
  PostImageSummaryRecord,
} from '@infra/db/repos/post-image/mapper'

export class SqlitePostImageRepository extends PostImageRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async save(image: PostImage): Promise<void> {
    this.database
      .prepare(
        `INSERT INTO post_images (project_id, date, title, slot, mime, data, updated_at)
         VALUES (@projectId, @date, @title, @slot, @mime, @data, @updatedAt)
         ON CONFLICT (project_id, date, title, slot) DO UPDATE SET
           mime = excluded.mime,
           data = excluded.data,
           updated_at = excluded.updated_at`,
      )
      .run(PostImageMapper.toPersistence(image))
  }

  async getOrThrow(key: PostImageKey): Promise<PostImage> {
    const record = this.database
      .prepare(
        `SELECT project_id AS projectId, date, title, slot, mime, data, updated_at AS updatedAt
         FROM post_images
         WHERE project_id = ? AND date = ? AND title = ? AND slot = ?`,
      )
      .get(key.projectId.toValue(), key.date, key.title, key.slot) as PostImageRecord | undefined

    if (!record) {
      throw new DomainError({
        code: 'IMAGE_NOT_FOUND',
        errorType: DangerErrors.NOT_FOUND,
        variables: [key.date, key.title, String(key.slot)],
      })
    }

    return PostImageMapper.toDomain(record)
  }

  async listByProject(projectId: ID): Promise<PostImageSummary[]> {
    const records = this.database
      .prepare(
        `SELECT project_id AS projectId, date, title, slot, mime, length(data) AS size
         FROM post_images
         WHERE project_id = ?
         ORDER BY date, title, slot`,
      )
      .all(projectId.toValue()) as PostImageSummaryRecord[]

    return records.map((record) => PostImageMapper.toSummaryDomain(record))
  }
}
