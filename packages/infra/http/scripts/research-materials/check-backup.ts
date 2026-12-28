import { DatabaseSync } from 'node:sqlite'
import { countRows } from './utils/count-rows'
import { ImportRefusal } from './utils/import-refusal'

function inspect(path: string) {
  const database = new DatabaseSync(path, { readOnly: true })

  try {
    const check = database.prepare('PRAGMA integrity_check').get() as { integrity_check: string }

    return { isIntact: check.integrity_check === 'ok', rows: countRows(database) }
  } finally {
    database.close()
  }
}

export function checkBackup(sourcePath: string, backupPath: string) {
  const backup = inspect(backupPath)
  const source = inspect(sourcePath)
  const differing = [...source.rows].filter(([table, total]) => backup.rows.get(table) !== total)

  if (!backup.isIntact || differing.length > 0) {
    throw new ImportRefusal(
      `O backup não confere com o banco (integridade: ${backup.isIntact ? 'ok' : 'falhou'}; ` +
        `tabelas com contagem diferente: ${differing.map(([table]) => table).join(', ') || 'nenhuma'}); ` +
        `nada foi gravado. Se o app gravou durante a cópia, repita com outro arquivo de backup: ${backupPath}`,
    )
  }
}
