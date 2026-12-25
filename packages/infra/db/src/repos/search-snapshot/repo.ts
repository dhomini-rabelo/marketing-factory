import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import {
  SearchSnapshot,
  SearchSnapshotHeader,
  SearchSnapshotRepository,
} from '@domain/search-performance'
import {
  SearchPageRecord,
  SearchQueryRecord,
  SearchReasonRecord,
  SearchSnapshotHeaderRecord,
  SearchSnapshotMapper,
  SearchSnapshotRecord,
} from '@infra/db/repos/search-snapshot/mapper'

const SNAPSHOT_COLUMNS = `
  id, project_id AS projectId, property, collected_at AS collectedAt,
  period_start AS periodStart, period_end AS periodEnd, clicks, impressions, ctr, position,
  indexed_pages AS indexedPages, not_indexed_pages AS notIndexedPages, created_at AS createdAt
`

const HEADER_COLUMNS = `
  id, property, collected_at AS collectedAt, period_start AS periodStart,
  period_end AS periodEnd
`

const QUERY_COLUMNS = `
  snapshot_id AS snapshotId, row_number AS rowNumber, query, clicks, impressions, ctr, position
`

const PAGE_COLUMNS = `
  snapshot_id AS snapshotId, row_number AS rowNumber, page, clicks, impressions, ctr, position
`

const REASON_COLUMNS = `
  snapshot_id AS snapshotId, row_number AS rowNumber, reason, pages
`

export class SqliteSearchSnapshotRepository extends SearchSnapshotRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async createSnapshot(snapshot: SearchSnapshot): Promise<SearchSnapshot> {
    const persisted = SearchSnapshotMapper.toPersistence(snapshot)
    const insert = this.database.transaction(() => {
      this.database
        .prepare(
          `INSERT INTO search_snapshots
             (id, project_id, property, collected_at, period_start, period_end, clicks,
              impressions, ctr, position, indexed_pages, not_indexed_pages, created_at)
           VALUES (@id, @projectId, @property, @collectedAt, @periodStart, @periodEnd, @clicks,
                   @impressions, @ctr, @position, @indexedPages, @notIndexedPages, @createdAt)`,
        )
        .run(persisted.snapshot)

      const insertQuery = this.database.prepare(
        `INSERT INTO search_snapshot_queries
           (snapshot_id, row_number, query, clicks, impressions, ctr, position)
         VALUES (@snapshotId, @rowNumber, @query, @clicks, @impressions, @ctr, @position)`,
      )
      persisted.queries.forEach((row) => insertQuery.run(row))

      const insertPage = this.database.prepare(
        `INSERT INTO search_snapshot_pages
           (snapshot_id, row_number, page, clicks, impressions, ctr, position)
         VALUES (@snapshotId, @rowNumber, @page, @clicks, @impressions, @ctr, @position)`,
      )
      persisted.pages.forEach((row) => insertPage.run(row))

      const insertReason = this.database.prepare(
        `INSERT INTO search_snapshot_reasons (snapshot_id, row_number, reason, pages)
         VALUES (@snapshotId, @rowNumber, @reason, @pages)`,
      )
      persisted.reasons.forEach((row) => insertReason.run(row))
    })

    insert.immediate()

    return snapshot
  }

  async findSnapshot(input: { projectId: ID; snapshotId?: ID }): Promise<SearchSnapshot | null> {
    const projectId = input.projectId.toValue()
    const record = (
      input.snapshotId
        ? this.database
            .prepare(
              `SELECT ${SNAPSHOT_COLUMNS} FROM search_snapshots WHERE project_id = ? AND id = ?`,
            )
            .get(projectId, input.snapshotId.toValue())
        : this.database
            .prepare(
              `SELECT ${SNAPSHOT_COLUMNS} FROM search_snapshots WHERE project_id = ?
               ORDER BY collected_at DESC, rowid DESC LIMIT 1`,
            )
            .get(projectId)
    ) as SearchSnapshotRecord | undefined

    if (!record) {
      return null
    }

    const queries = this.database
      .prepare(
        `SELECT ${QUERY_COLUMNS} FROM search_snapshot_queries
         WHERE snapshot_id = ? ORDER BY row_number`,
      )
      .all(record.id) as SearchQueryRecord[]
    const pages = this.database
      .prepare(
        `SELECT ${PAGE_COLUMNS} FROM search_snapshot_pages
         WHERE snapshot_id = ? ORDER BY row_number`,
      )
      .all(record.id) as SearchPageRecord[]
    const reasons = this.database
      .prepare(
        `SELECT ${REASON_COLUMNS} FROM search_snapshot_reasons
         WHERE snapshot_id = ? ORDER BY row_number`,
      )
      .all(record.id) as SearchReasonRecord[]

    return SearchSnapshotMapper.toDomain(record, queries, pages, reasons)
  }

  async listSnapshotHeaders(projectId: ID): Promise<SearchSnapshotHeader[]> {
    const records = this.database
      .prepare(
        `SELECT ${HEADER_COLUMNS} FROM search_snapshots WHERE project_id = ?
         ORDER BY collected_at DESC, rowid DESC`,
      )
      .all(projectId.toValue()) as SearchSnapshotHeaderRecord[]

    return records.map((record) => SearchSnapshotMapper.toHeader(record))
  }
}
