import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import {
  XCompetitorData,
  XRound,
  XRoundDocument,
  XRoundRepository,
  XSaveResult,
} from '@domain/competitor-analysis'
import {
  XCompetitorRecord,
  XDocumentRecord,
  XRoundMapper,
  XRoundRecord,
} from '@infra/db/repos/x-round/mapper'

const ROUND_COLUMNS = `
  id, project_id AS projectId, tool, started_at AS startedAt, note,
  expected_competitors AS expectedCompetitors, created_at AS createdAt
`

const COMPETITOR_COLUMNS = `
  id, round_id AS roundId, normalized_name AS normalizedName, name, data, saved_at AS savedAt
`

const DOCUMENT_COLUMNS = `
  id, round_id AS roundId, kind, data, saved_at AS savedAt
`

export class SqliteXRoundRepository extends XRoundRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async createRound(round: XRound): Promise<XRound> {
    this.database
      .prepare(
        `INSERT INTO x_rounds
           (id, project_id, tool, started_at, note, expected_competitors, created_at)
         VALUES (@id, @projectId, @tool, @startedAt, @note, @expectedCompetitors, @createdAt)`,
      )
      .run(XRoundMapper.toPersistence(round))

    return round
  }

  async findRound(input: { projectId: ID; roundId: ID }): Promise<XRound | null> {
    const record = this.database
      .prepare(`SELECT ${ROUND_COLUMNS} FROM x_rounds WHERE project_id = ? AND id = ?`)
      .get(input.projectId.toValue(), input.roundId.toValue()) as XRoundRecord | undefined

    return record ? XRoundMapper.toDomain(record) : null
  }

  async listRounds(projectId: ID): Promise<XRound[]> {
    const records = this.database
      .prepare(
        `SELECT ${ROUND_COLUMNS} FROM x_rounds WHERE project_id = ?
         ORDER BY created_at, rowid`,
      )
      .all(projectId.toValue()) as XRoundRecord[]

    return records.map((record) => XRoundMapper.toDomain(record))
  }

  async saveCompetitor(competitor: XCompetitorData): Promise<XSaveResult> {
    const persisted = XRoundMapper.competitorToPersistence(competitor)
    const save = this.database.transaction((): XSaveResult => {
      const existing = this.database
        .prepare('SELECT 1 FROM x_round_competitors WHERE round_id = ? AND normalized_name = ?')
        .get(persisted.roundId, persisted.normalizedName)

      this.database
        .prepare(
          `INSERT INTO x_round_competitors (id, round_id, normalized_name, name, data, saved_at)
           VALUES (@id, @roundId, @normalizedName, @name, @data, @savedAt)
           ON CONFLICT (round_id, normalized_name)
           DO UPDATE SET name = excluded.name, data = excluded.data, saved_at = excluded.saved_at`,
        )
        .run(persisted)

      return { wasCreated: !existing }
    })

    return save.immediate()
  }

  async findCompetitor(input: {
    roundId: ID
    normalizedName: string
  }): Promise<XCompetitorData | null> {
    const record = this.database
      .prepare(
        `SELECT ${COMPETITOR_COLUMNS} FROM x_round_competitors
         WHERE round_id = ? AND normalized_name = ?`,
      )
      .get(input.roundId.toValue(), input.normalizedName) as XCompetitorRecord | undefined

    return record ? XRoundMapper.competitorToDomain(record) : null
  }

  async listCompetitors(roundId: ID): Promise<XCompetitorData[]> {
    const records = this.database
      .prepare(
        `SELECT ${COMPETITOR_COLUMNS} FROM x_round_competitors
         WHERE round_id = ? ORDER BY rowid`,
      )
      .all(roundId.toValue()) as XCompetitorRecord[]

    return records.map((record) => XRoundMapper.competitorToDomain(record))
  }

  async saveDocument(document: XRoundDocument): Promise<XSaveResult> {
    const persisted = XRoundMapper.documentToPersistence(document)
    const save = this.database.transaction((): XSaveResult => {
      const existing = this.database
        .prepare('SELECT 1 FROM x_round_documents WHERE round_id = ? AND kind = ?')
        .get(persisted.roundId, persisted.kind)

      this.database
        .prepare(
          `INSERT INTO x_round_documents (id, round_id, kind, data, saved_at)
           VALUES (@id, @roundId, @kind, @data, @savedAt)
           ON CONFLICT (round_id, kind)
           DO UPDATE SET data = excluded.data, saved_at = excluded.saved_at`,
        )
        .run(persisted)

      return { wasCreated: !existing }
    })

    return save.immediate()
  }

  async listDocuments(roundId: ID): Promise<XRoundDocument[]> {
    const records = this.database
      .prepare(`SELECT ${DOCUMENT_COLUMNS} FROM x_round_documents WHERE round_id = ? ORDER BY rowid`)
      .all(roundId.toValue()) as XDocumentRecord[]

    return records.map((record) => XRoundMapper.documentToDomain(record))
  }
}
