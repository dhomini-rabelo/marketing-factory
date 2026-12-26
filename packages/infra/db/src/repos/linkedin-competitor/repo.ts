import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { LinkedinCompetitorData, LinkedinCompetitorRepository } from '@domain/competitor-analysis'
import {
  LinkedinCompetitorMapper,
  LinkedinCompetitorRecord,
} from '@infra/db/repos/linkedin-competitor/mapper'

const COMPETITOR_COLUMNS = `
  id, project_id AS projectId, normalized_name AS normalizedName, name,
  collected_at AS collectedAt, status, followers, post_count AS postCount, data
`

export class SqliteLinkedinCompetitorRepository extends LinkedinCompetitorRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async replaceForCompetitor(
    data: LinkedinCompetitorData,
  ): Promise<{ data: LinkedinCompetitorData; wasCreated: boolean }> {
    const record = LinkedinCompetitorMapper.toPersistence(data)
    const replace = this.database.transaction(() => {
      const existing = this.findRecord(record.projectId, record.normalizedName)

      if (existing) {
        this.database
          .prepare(
            `UPDATE linkedin_competitors SET
               name = @name, collected_at = @collectedAt, status = @status,
               followers = @followers, post_count = @postCount, data = @data
             WHERE project_id = @projectId AND normalized_name = @normalizedName`,
          )
          .run(record)
      } else {
        this.database
          .prepare(
            `INSERT INTO linkedin_competitors
               (id, project_id, normalized_name, name, collected_at, status, followers,
                post_count, data)
             VALUES (@id, @projectId, @normalizedName, @name, @collectedAt, @status, @followers,
                     @postCount, @data)`,
          )
          .run(record)
      }

      const saved = this.findRecord(record.projectId, record.normalizedName) as LinkedinCompetitorRecord

      return { data: LinkedinCompetitorMapper.toDomain(saved), wasCreated: existing === undefined }
    })

    return replace.immediate()
  }

  async findByCompetitor(
    projectId: ID,
    normalizedName: string,
  ): Promise<LinkedinCompetitorData | null> {
    const record = this.findRecord(projectId.toValue(), normalizedName)

    return record ? LinkedinCompetitorMapper.toDomain(record) : null
  }

  async listByProject(projectId: ID): Promise<LinkedinCompetitorData[]> {
    const records = this.database
      .prepare(
        `SELECT ${COMPETITOR_COLUMNS} FROM linkedin_competitors
         WHERE project_id = ? ORDER BY normalized_name`,
      )
      .all(projectId.toValue()) as LinkedinCompetitorRecord[]

    return records.map((record) => LinkedinCompetitorMapper.toDomain(record))
  }

  private findRecord(
    projectId: string,
    normalizedName: string,
  ): LinkedinCompetitorRecord | undefined {
    return this.database
      .prepare(
        `SELECT ${COMPETITOR_COLUMNS} FROM linkedin_competitors
         WHERE project_id = ? AND normalized_name = ?`,
      )
      .get(projectId, normalizedName) as LinkedinCompetitorRecord | undefined
  }
}
