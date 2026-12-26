import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { MarketResearchChapter, MarketResearchRepository } from '@domain/competitor-analysis'
import {
  MarketResearchChapterMapper,
  MarketResearchChapterRecord,
} from '@infra/db/repos/market-research/mapper'

const CHAPTER_COLUMNS = `
  id, project_id AS projectId, chapter_id AS chapterId, researched_at AS researchedAt,
  saved_at AS savedAt, home_market AS homeMarket, data
`

export class SqliteMarketResearchRepository extends MarketResearchRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async replaceForChapter(
    chapter: MarketResearchChapter,
  ): Promise<{ chapter: MarketResearchChapter; wasCreated: boolean }> {
    const record = MarketResearchChapterMapper.toPersistence(chapter)
    const replace = this.database.transaction(() => {
      const existing = this.findRecord(record.projectId, record.chapterId)

      this.database
        .prepare(
          `INSERT INTO market_research_chapters
             (id, project_id, chapter_id, researched_at, saved_at, home_market, data)
           VALUES (@id, @projectId, @chapterId, @researchedAt, @savedAt, @homeMarket, @data)
           ON CONFLICT (project_id, chapter_id) DO UPDATE SET
             researched_at = excluded.researched_at,
             saved_at = excluded.saved_at,
             home_market = excluded.home_market,
             data = excluded.data`,
        )
        .run(record)

      const saved = this.findRecord(record.projectId, record.chapterId) as MarketResearchChapterRecord

      return { chapter: MarketResearchChapterMapper.toDomain(saved), wasCreated: existing === undefined }
    })

    return replace.immediate()
  }

  async listByProject(projectId: ID): Promise<MarketResearchChapter[]> {
    const records = this.database
      .prepare(
        `SELECT ${CHAPTER_COLUMNS} FROM market_research_chapters
         WHERE project_id = ? ORDER BY chapter_id`,
      )
      .all(projectId.toValue()) as MarketResearchChapterRecord[]

    return records.map((record) => MarketResearchChapterMapper.toDomain(record))
  }

  private findRecord(projectId: string, chapterId: string): MarketResearchChapterRecord | undefined {
    return this.database
      .prepare(
        `SELECT ${CHAPTER_COLUMNS} FROM market_research_chapters
         WHERE project_id = ? AND chapter_id = ?`,
      )
      .get(projectId, chapterId) as MarketResearchChapterRecord | undefined
  }
}
