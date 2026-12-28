import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { copyDatabase } from './research-materials/copy-database'
import { importMaterials } from './research-materials/import-materials'
import { readManifest } from './research-materials/read-manifest'
import { formatReport } from './research-materials/utils/format-report'
import { describeFailure } from './research-materials/utils/import-refusal'
import { readArguments } from './research-materials/utils/read-arguments'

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
