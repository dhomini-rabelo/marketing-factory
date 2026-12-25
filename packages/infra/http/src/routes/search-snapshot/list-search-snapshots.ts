import type { NextFunction, Request, Response } from 'express'
import { ListSearchSnapshotsUseCase } from '@domain/search-performance'
import { HttpStatus } from '@modules/utils'
import { SearchSnapshotPresenter } from '@infra/http/presenters/search-snapshot-presenter'
import { projectRepository, searchSnapshotRepository } from '@infra/http/repositories'
import { searchSnapshotProjectParamsSchema } from '@infra/http/routes/search-snapshot/search-snapshot-schemas'

const listSearchSnapshotsUseCase = new ListSearchSnapshotsUseCase({
  project: projectRepository,
  searchSnapshot: searchSnapshotRepository,
})

export async function listSearchSnapshots(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = searchSnapshotProjectParamsSchema.parse(request.params)
    const result = await listSearchSnapshotsUseCase.execute({ projectId: params.id })

    return response.status(HttpStatus.OK).json(SearchSnapshotPresenter.toListHttp(result))
  } catch (error) {
    next(error)
  }
}
