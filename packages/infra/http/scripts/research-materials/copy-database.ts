import { existsSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { checkBackup } from './check-backup'
import { ImportRefusal } from './utils/import-refusal'

export function copyDatabase(from: string, to: string) {
  if (existsSync(to)) {
    throw new ImportRefusal(`O arquivo de backup já existe: ${to}`)
  }

  const database = new DatabaseSync(from, { readOnly: true })

  try {
    database.prepare('VACUUM INTO ?').run(to)
  } finally {
    database.close()
  }

  checkBackup(from, to)
}
