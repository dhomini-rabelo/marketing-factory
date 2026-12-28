import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { copyDatabase } from './research-materials/copy-database'
import { importMaterials } from './research-materials/import-materials'
import { readManifest } from './research-materials/read-manifest'
import { formatReport } from './research-materials/utils/format-report'
import { describeFailure, ImportRefusal } from './research-materials/utils/import-refusal'

const USAGE =
  'Uso (em packages/infra/http): import-research-materials.ts <banco> <id-do-projeto> <manifesto.json> ' +
  '[--gravar --backup <arquivo>]'

function readArguments() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { gravar: { type: 'boolean', default: false }, backup: { type: 'string' } },
  })
  const [databasePath, projectId, manifestPath] = positionals

  if (!databasePath || !projectId || !manifestPath || values.gravar !== Boolean(values.backup)) {
    throw new ImportRefusal(`--gravar e --backup só valem juntos. ${USAGE}`)
  }

  if (!existsSync(databasePath)) {
    throw new ImportRefusal(`Banco não encontrado: ${databasePath}`)
  }

  return { databasePath, projectId, manifestPath, backupPath: values.backup }
}

async function rehearse(options: Parameters<typeof importMaterials>[0]) {
  const directory = mkdtempSync(join(tmpdir(), 'research-materials-rehearsal-'))

  try {
    const copyPath = join(directory, 'copy.sqlite')

    copyDatabase(options.databasePath, copyPath)

    return await importMaterials({ ...options, databasePath: copyPath })
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

async function main() {
  const { databasePath, projectId, manifestPath, backupPath } = readArguments()
  const options = { databasePath, projectId, manifest: readManifest(manifestPath) }

  if (!backupPath) {
    const report = await rehearse(options)

    console.log(`Ensaio em cópia: nada foi gravado no banco.\n${formatReport(report)}`)

    return
  }

  copyDatabase(databasePath, resolve(backupPath))

  const report = await importMaterials(options)

  console.log(`Gravado, com backup em ${resolve(backupPath)}.\n${formatReport(report)}`)
}

main().catch((error) => {
  console.error(describeFailure(error))
  process.exitCode = 1
})
