import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import { TiktokRound, TiktokRoundRepository } from '@domain/competitor-analysis'
import { TiktokRoundMapper, TiktokRoundRecord } from '@infra/db/repos/tiktok-round/mapper'

const ROUND_COLUMNS = `
  id, project_id AS projectId, collected_at AS collectedAt, created_at AS createdAt,
  saved_at AS savedAt, data
`

export class SqliteTiktokRoundRepository extends TiktokRoundRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async create(round: TiktokRound): Promise<TiktokRound> {
    this.database
      .prepare(
        `INSERT INTO tiktok_rounds (id, project_id, collected_at, created_at, saved_at, data)
         VALUES (@id, @projectId, @collectedAt, @createdAt, @savedAt, @data)`,
      )
      .run(TiktokRoundMapper.toPersistence(round))

    return round
  }

  async replace(round: TiktokRound): Promise<TiktokRound> {
    this.database
      .prepare(
        `UPDATE tiktok_rounds SET collected_at = @collectedAt, saved_at = @savedAt, data = @data
         WHERE id = @id AND project_id = @projectId`,
      )
      .run(TiktokRoundMapper.toPersistence(round))

    return round
  }

  async findInProject(input: { projectId: ID; roundId: ID }): Promise<TiktokRound | null> {
    const record = this.database
      .prepare(`SELECT ${ROUND_COLUMNS} FROM tiktok_rounds WHERE project_id = ? AND id = ?`)
      .get(input.projectId.toValue(), input.roundId.toValue()) as TiktokRoundRecord | undefined

    return record ? TiktokRoundMapper.toDomain(record) : null
  }

  async listByProject(projectId: ID): Promise<TiktokRound[]> {
    const records = this.database
      .prepare(
        `SELECT ${ROUND_COLUMNS} FROM tiktok_rounds WHERE project_id = ?
         ORDER BY collected_at DESC, created_at DESC`,
      )
      .all(projectId.toValue()) as TiktokRoundRecord[]

    return records.map((record) => TiktokRoundMapper.toDomain(record))
  }
}
