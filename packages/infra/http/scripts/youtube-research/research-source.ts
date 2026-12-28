import { DatabaseSync } from 'node:sqlite'

export class ResearchSource {
  private readonly database: DatabaseSync

  constructor(path: string) {
    this.database = new DatabaseSync(path, { readOnly: true })
  }

  rows<Row>(sql: string): Row[] {
    return this.database.prepare(sql).all() as unknown as Row[]
  }

  hasTable(name: string): boolean {
    const found = this.database.prepare('SELECT 1 FROM sqlite_master WHERE name = ?').get(name)

    return found !== undefined
  }

  count(sql: string): number {
    return Number(Object.values(this.database.prepare(sql).get() ?? {})[0])
  }

  close() {
    this.database.close()
  }
}
