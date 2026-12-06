import type { NextFunction, Request, Response } from 'express'
import { SaveSearchSnapshotUseCase } from '@domain/search-performance'
import { HttpStatus } from '@modules/utils'
import { SearchSnapshotPresenter } from '@infra/http/presenters/search-snapshot-presenter'
import { projectRepository, searchSnapshotRepository } from '@infra/http/repositories'
import {
  searchSnapshotBodySchema,
  searchSnapshotProjectParamsSchema,
} from '@infra/http/routes/search-snapshot/search-snapshot-schemas'

const saveSearchSnapshotUseCase = new SaveSearchSnapshotUseCase({
  project: projectRepository,
  searchSnapshot: searchSnapshotRepository,
})

export async function saveSearchSnapshot(request: Request, response: Response, next: NextFunction) {
  try {
    const params = searchSnapshotProjectParamsSchema.parse(request.params)
    const body = searchSnapshotBodySchema.parse(request.body ?? {})
    const result = await saveSearchSnapshotUseCase.execute({
      projectId: params.id,
      ...body,
      indexing: body.indexing ?? null,
    })

    return response.status(HttpStatus.CREATED).json(SearchSnapshotPresenter.toSavedHttp(result))
  } catch (error) {
    next(error)
  }
}
