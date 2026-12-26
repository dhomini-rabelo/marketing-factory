import { DatabaseSync } from 'node:sqlite'

export class ResearchSource {
  private readonly database: DatabaseSync

  constructor(path: string) {
    this.database = new DatabaseSync(path, { readOnly: true })
  }

  rows<Row>(sql: string): Row[] {
    return this.database.prepare(sql).all() as unknown as Row[]
  }

  count(sql: string): number {
    return Number(Object.values(this.database.prepare(sql).get() ?? {})[0])
  }

  close() {
    this.database.close()
  }
}
