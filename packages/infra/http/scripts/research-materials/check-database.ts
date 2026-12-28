import { countRows } from './utils/count-rows'
import type { Database } from './utils/database'
import { ImportRefusal } from './utils/import-refusal'

const MATERIAL_TABLE = 'research_materials'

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
