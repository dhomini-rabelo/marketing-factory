import { createID, DomainError } from '@domain/base'
import { SqliteProjectRepository } from '@infra/db'
import type { Database } from './database'
import { ImportRefusal } from './import-refusal'

export async function requireProject(database: Database, projectId: string) {
  try {
    await new SqliteProjectRepository(database).getOrThrow(createID(projectId))
  } catch (error) {
    if (error instanceof DomainError && error.response.code === 'PROJECT_NOT_FOUND') {
      throw new ImportRefusal('Projeto não encontrado no banco')
    }

    throw error
  }
}
