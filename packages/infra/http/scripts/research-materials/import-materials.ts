import { DomainError } from '@domain/base'
import { AddMissingResearchMaterialsUseCase } from '@domain/competitor-analysis'
import { openDatabase, SqliteProjectRepository, SqliteResearchMaterialRepository } from '@infra/db'
import { checkDatabase } from './check-database'
import { readInstagramOrigin } from './read-instagram-origin'
import { readLinkedinOrigin } from './read-linkedin-origin'
import type { Manifest } from './read-manifest'
import { readRedditOrigin } from './read-reddit-origin'
import { readTiktokOrigin } from './read-tiktok-origin'
import { readXOrigin } from './read-x-origin'
import { readYoutubeOrigin } from './read-youtube-origin'
import { countByLabel } from './utils/count-items'
import { countRows } from './utils/count-rows'
import type { Database } from './utils/database'
import { ImportRefusal } from './utils/import-refusal'
import type { OriginReading } from './utils/origin-reading'
import { requireProject } from './utils/require-project'
import { refuseRepeatedKeys, validateItems } from './utils/validate-items'

type Options = { databasePath: string; projectId: string; manifest: Manifest }

function readOrigins(database: Database, projectId: string, manifest: Manifest): Promise<OriginReading[]> {
  const readings = [
    manifest.youtube && readYoutubeOrigin({ database, projectId, origin: manifest.youtube }),
    manifest.reddit && readRedditOrigin(manifest.reddit),
    manifest.x ? readXOrigin(manifest.x) : undefined,
    manifest.instagram
      ? readInstagramOrigin({ database, projectId, folder: manifest.instagram })
      : undefined,
    manifest.linkedin ? readLinkedinOrigin({ database, projectId, path: manifest.linkedin }) : undefined,
    manifest.tiktok ? readTiktokOrigin({ database, projectId, path: manifest.tiktok }) : undefined,
  ]

  return Promise.all(readings.filter((reading) => reading !== undefined))
}

function countSaved(database: Database, projectId: string) {
  const rows = database
    .prepare('SELECT research, kind FROM research_materials WHERE project_id = ?')
    .all(projectId) as { research: string; kind: string }[]

  return countByLabel(rows.map(({ research, kind }) => `${research}/${kind}`))
}

async function addItems(database: Database, projectId: string, items: ReturnType<typeof validateItems>) {
  const addMissing = new AddMissingResearchMaterialsUseCase({
    project: new SqliteProjectRepository(database),
    researchMaterial: new SqliteResearchMaterialRepository(database),
  })

  try {
    return await addMissing.execute({ projectId, items })
  } catch (error) {
    if (error instanceof DomainError && error.response.code === 'RESEARCH_MATERIAL_CONFLICT') {
      throw new ImportRefusal(
        'Há conteúdo diferente do já gravado; a importação inteira foi desfeita. ' +
          `Linhas (pesquisa/tipo/id): ${error.response.variables?.join(', ')}`,
      )
    }

    throw error
  }
}

export async function importMaterials({ databasePath, projectId, manifest }: Options) {
  const database = openDatabase(databasePath)

  try {
    await requireProject(database, projectId)

    const readings = await readOrigins(database, projectId, manifest)

    refuseRepeatedKeys(readings)

    const items = validateItems(readings)
    database.exec('BEGIN IMMEDIATE')

    const rowsBefore = countRows(database)
    const savedBefore = countSaved(database, projectId)
    const result = await addItems(database, projectId, items)

    checkDatabase(database, rowsBefore, result.added)

    const savedAfter = countSaved(database, projectId)

    database.exec('COMMIT')

    const read = countByLabel(items.map(({ research, kind }) => `${research}/${kind}`))
    const kinds = [...read].map(([label, total]) => {
      const added = (savedAfter.get(label) ?? 0) - (savedBefore.get(label) ?? 0)

      return { label, added, alreadySaved: total - added }
    })

    return { kinds, added: result.added, alreadySaved: result.alreadySaved, readings }
  } catch (error) {
    if (database.inTransaction) {
      database.exec('ROLLBACK')
    }

    throw error
  } finally {
    database.close()
  }
}
