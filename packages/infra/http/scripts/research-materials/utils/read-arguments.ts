import { existsSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { ImportRefusal } from './import-refusal'

const USAGE =
  'Uso (em packages/infra/http): import-research-materials.ts <banco> <id-do-projeto> <manifesto.json> ' +
  '[--gravar --backup <arquivo>]'

function parseCommandLine() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: { gravar: { type: 'boolean', default: false }, backup: { type: 'string' } },
    })
  } catch {
    throw new ImportRefusal(`Opção desconhecida ou sem valor. ${USAGE}`)
  }
}

export function readArguments() {
  const { values, positionals } = parseCommandLine()
  const [databasePath, projectId, manifestPath] = positionals

  if (!databasePath || !projectId || !manifestPath || values.gravar !== Boolean(values.backup)) {
    throw new ImportRefusal(`--gravar e --backup só valem juntos. ${USAGE}`)
  }

  if (!existsSync(databasePath)) {
    throw new ImportRefusal(`Banco não encontrado: ${databasePath}`)
  }

  return { databasePath, projectId, manifestPath, backupPath: values.backup }
}
