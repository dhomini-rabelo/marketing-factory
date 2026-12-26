import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { YoutubeResearch, YoutubeResearchRepository } from '@domain/competitor-analysis'
import { YoutubeResearchMapper, YoutubeResearchRecord } from '@infra/db/repos/youtube-research/mapper'

const RESEARCH_COLUMNS = 'id, project_id AS projectId, collected_at AS collectedAt, data'

export class SqliteYoutubeResearchRepository extends YoutubeResearchRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async replaceForProject(
    research: YoutubeResearch,
  ): Promise<{ research: YoutubeResearch; wasCreated: boolean }> {
    const record = YoutubeResearchMapper.toPersistence(research)
    const replace = this.database.transaction(() => {
      const existing = this.findRecord(record.projectId)

      this.database
        .prepare(
          `INSERT INTO youtube_researches (project_id, id, collected_at, data)
           VALUES (@projectId, @id, @collectedAt, @data)
           ON CONFLICT (project_id) DO UPDATE SET
             collected_at = excluded.collected_at,
             data = excluded.data`,
        )
        .run(record)

      return {
        research: YoutubeResearchMapper.toDomain(this.findRecord(record.projectId) as YoutubeResearchRecord),
        wasCreated: existing === undefined,
      }
    })

    return replace.immediate()
  }

  async findByProject(projectId: ID): Promise<YoutubeResearch | null> {
    const record = this.findRecord(projectId.toValue())

    return record ? YoutubeResearchMapper.toDomain(record) : null
  }

  private findRecord(projectId: string): YoutubeResearchRecord | undefined {
    return this.database
      .prepare(`SELECT ${RESEARCH_COLUMNS} FROM youtube_researches WHERE project_id = ?`)
      .get(projectId) as YoutubeResearchRecord | undefined
  }
}
