import type { NextFunction, Request, Response } from 'express'
import { GetSearchSnapshotUseCase } from '@domain/search-performance'
import { HttpStatus } from '@modules/utils'
import { SearchSnapshotPresenter } from '@infra/http/presenters/search-snapshot-presenter'
import { projectRepository, searchSnapshotRepository } from '@infra/http/repositories'
import { searchSnapshotParamsSchema } from '@infra/http/routes/search-snapshot/search-snapshot-schemas'

const getSearchSnapshotUseCase = new GetSearchSnapshotUseCase({
  project: projectRepository,
  searchSnapshot: searchSnapshotRepository,
})

export async function getSearchSnapshot(request: Request, response: Response, next: NextFunction) {
  try {
    const params = searchSnapshotParamsSchema.parse(request.params)
    const result = await getSearchSnapshotUseCase.execute({
      projectId: params.id,
      snapshotId: params.snapshotId,
    })

    return response.status(HttpStatus.OK).json(SearchSnapshotPresenter.toHttp(result))
  } catch (error) {
    next(error)
  }
}
