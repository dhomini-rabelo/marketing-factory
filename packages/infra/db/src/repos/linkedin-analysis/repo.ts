import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { LinkedinAnalysis, LinkedinAnalysisRepository } from '@domain/competitor-analysis'
import {
  LinkedinAnalysisMapper,
  LinkedinAnalysisRecord,
} from '@infra/db/repos/linkedin-analysis/mapper'

const ANALYSIS_COLUMNS = `
  id, project_id AS projectId, analyzed_at AS analyzedAt, collected_at AS collectedAt,
  saved_at AS savedAt, data
`

export class SqliteLinkedinAnalysisRepository extends LinkedinAnalysisRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async replaceForProject(
    analysis: LinkedinAnalysis,
  ): Promise<{ data: LinkedinAnalysis; wasCreated: boolean }> {
    const record = LinkedinAnalysisMapper.toPersistence(analysis)
    const replace = this.database.transaction(() => {
      const existing = this.findRecord(record.projectId)

      if (existing) {
        this.database
          .prepare(
            `UPDATE linkedin_analyses SET
               analyzed_at = @analyzedAt, collected_at = @collectedAt, saved_at = @savedAt,
               data = @data
             WHERE project_id = @projectId`,
          )
          .run(record)
      } else {
        this.database
          .prepare(
            `INSERT INTO linkedin_analyses (id, project_id, analyzed_at, collected_at, saved_at, data)
             VALUES (@id, @projectId, @analyzedAt, @collectedAt, @savedAt, @data)`,
          )
          .run(record)
      }

      const saved = this.findRecord(record.projectId) as LinkedinAnalysisRecord

      return { data: LinkedinAnalysisMapper.toDomain(saved), wasCreated: existing === undefined }
    })

    return replace.immediate()
  }

  async findByProject(projectId: ID): Promise<LinkedinAnalysis | null> {
    const record = this.findRecord(projectId.toValue())

    return record ? LinkedinAnalysisMapper.toDomain(record) : null
  }

  private findRecord(projectId: string): LinkedinAnalysisRecord | undefined {
    return this.database
      .prepare(`SELECT ${ANALYSIS_COLUMNS} FROM linkedin_analyses WHERE project_id = ?`)
      .get(projectId) as LinkedinAnalysisRecord | undefined
  }
}
