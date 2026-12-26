import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { CalendarPost, CalendarPostRepository } from '@domain/projects'
import { CalendarPostMapper, CalendarPostRecord } from '@infra/db/repos/calendar-post/mapper'

export class SqliteCalendarPostRepository extends CalendarPostRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async save(post: CalendarPost): Promise<void> {
    this.database
      .prepare(
        `INSERT INTO calendar_posts (project_id, date, title, content, updated_at)
         VALUES (@projectId, @date, @title, @content, @updatedAt)
         ON CONFLICT (project_id, date, title) DO UPDATE SET
           content = excluded.content,
           updated_at = excluded.updated_at`,
      )
      .run(CalendarPostMapper.toPersistence(post))
  }

  async listByProject(projectId: ID): Promise<CalendarPost[]> {
    const records = this.database
      .prepare(
        `SELECT project_id AS projectId, date, title, content, updated_at AS updatedAt
         FROM calendar_posts
         WHERE project_id = ?
         ORDER BY date, title`,
      )
      .all(projectId.toValue()) as CalendarPostRecord[]

    return records.map((record) => CalendarPostMapper.toDomain(record))
  }
}
