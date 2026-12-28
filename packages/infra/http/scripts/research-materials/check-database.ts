import type { Database } from './utils/database'
import { ImportRefusal } from './utils/import-refusal'

const MATERIAL_TABLE = 'research_materials'

export function countRows(database: Database) {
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

export function checkDatabase(database: Database, before: Map<string, number>, added: number) {
  const after = countRows(database)
  const shrunk = [...before].filter(([table, total]) => (after.get(table) ?? 0) < total)
  const growth = (after.get(MATERIAL_TABLE) ?? 0) - (before.get(MATERIAL_TABLE) ?? 0)
  const integrity = database.pragma('integrity_check', { simple: true })

  if (shrunk.length > 0 || growth !== added || integrity !== 'ok') {
    throw new ImportRefusal(
      `Conferência final falhou (tabelas que perderam linhas: ${shrunk.map(([table]) => table).join(', ') || 'nenhuma'}; ` +
        `crescimento ${growth} de ${added}; integridade ${String(integrity)}). A importação inteira foi desfeita`,
    )
  }
}
