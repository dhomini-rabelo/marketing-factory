import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import {
  ResearchMaterial,
  ResearchMaterialAddResult,
  ResearchMaterialCount,
  ResearchMaterialKind,
  ResearchMaterialPage,
  ResearchMaterialPageQuery,
  ResearchMaterialRepository,
  ResearchMaterialSaveResult,
  ResearchMaterialScope,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'
import {
  ResearchMaterialMapper,
  ResearchMaterialRecord,
  ResearchMaterialSummaryRecord,
} from '@infra/db/repos/research-material/mapper'
import { BatchConflictRollback } from '@infra/db/repos/research-material/utils/batch-conflict-rollback'
import { hasSameContent } from '@infra/db/repos/research-material/utils/has-same-content'
import {
  FIND_BY_KEY,
  INSERT_MATERIAL,
  SUMMARY_COLUMNS,
  UPSERT_MATERIAL,
} from '@infra/db/repos/research-material/utils/research-material-queries'

export class SqliteResearchMaterialRepository extends ResearchMaterialRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async saveMany(materials: ResearchMaterial[]): Promise<ResearchMaterialSaveResult> {
    const save = this.database.transaction(() => {
      const upsert = this.database.prepare(UPSERT_MATERIAL)
      const result = { created: 0, updated: 0 }

      for (const material of materials) {
        const record = ResearchMaterialMapper.toPersistence(material)

        if (this.findByKey(record)) {
          result.updated += 1
        } else {
          result.created += 1
        }

        upsert.run(record)
      }

      return result
    })

    return save.immediate()
  }

  async addMissing(materials: ResearchMaterial[]): Promise<ResearchMaterialAddResult> {
    const add = this.database.transaction(() => {
      const insert = this.database.prepare(INSERT_MATERIAL)
      const result: ResearchMaterialAddResult = { added: 0, alreadySaved: 0, conflicts: [] }

      for (const material of materials) {
        const record = ResearchMaterialMapper.toPersistence(material)
        const saved = this.findByKey(record)

        if (!saved) {
          insert.run(record)
          result.added += 1
        } else if (hasSameContent(saved, record)) {
          result.alreadySaved += 1
        } else {
          result.conflicts.push({
            research: material.props.research,
            kind: material.props.kind,
            id: saved.id,
          })
        }
      }

      if (result.conflicts.length > 0) {
        throw new BatchConflictRollback({ ...result, added: 0 })
      }

      return result
    })

    try {
      return add.immediate()
    } catch (error) {
      if (error instanceof BatchConflictRollback) {
        return error.result
      }

      throw error
    }
  }

  async countByKind(scope: ResearchMaterialScope): Promise<ResearchMaterialCount[]> {
    const rows = this.database
      .prepare(
        `SELECT kind, COUNT(*) AS count FROM research_materials
         WHERE project_id = ? AND research = ? GROUP BY kind ORDER BY kind`,
      )
      .all(scope.projectId.toValue(), scope.research) as { kind: string; count: number }[]

    return rows.map((row) => ({ kind: toEnumMember(ResearchMaterialKind, row.kind), count: row.count }))
  }

  async listPage(query: ResearchMaterialPageQuery): Promise<ResearchMaterialPage> {
    const filter = 'WHERE project_id = ? AND research = ? AND kind = ?'
    const values = [query.projectId.toValue(), query.research, query.kind]

    const records = this.database
      .prepare(
        `SELECT ${SUMMARY_COLUMNS} FROM research_materials ${filter}
         ORDER BY item_key LIMIT ? OFFSET ?`,
      )
      .all(...values, query.limit, query.offset) as ResearchMaterialSummaryRecord[]
    const total = this.database
      .prepare(`SELECT COUNT(*) FROM research_materials ${filter}`)
      .pluck()
      .get(...values) as number

    return { items: records.map(ResearchMaterialMapper.toSummary), total }
  }

  async findById(scope: ResearchMaterialScope & { id: ID }): Promise<ResearchMaterial | null> {
    const record = this.database
      .prepare(
        `SELECT ${SUMMARY_COLUMNS}, data FROM research_materials
         WHERE project_id = ? AND research = ? AND id = ?`,
      )
      .get(scope.projectId.toValue(), scope.research, scope.id.toValue()) as
      | ResearchMaterialRecord
      | undefined

    return record ? ResearchMaterialMapper.toDomain(record) : null
  }

  private findByKey(record: ResearchMaterialRecord): ResearchMaterialRecord | undefined {
    return this.database.prepare(FIND_BY_KEY).get(record) as ResearchMaterialRecord | undefined
  }
}
