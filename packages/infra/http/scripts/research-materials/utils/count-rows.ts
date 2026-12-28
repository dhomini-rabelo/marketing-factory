type Queryable = { prepare: (sql: string) => { all: () => unknown[]; get: () => unknown } }

export function countRows(database: Queryable) {
  const tables = database
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
    .all() as { name: string }[]

  return new Map(
    tables.map(({ name }) => {
      const { total } = database.prepare(`SELECT COUNT(*) AS total FROM "${name}"`).get() as { total: number }

      return [name, total]
    }),
  )
}
