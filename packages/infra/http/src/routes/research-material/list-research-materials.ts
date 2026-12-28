import type { NextFunction, Request, Response } from 'express'
import { ListResearchMaterialsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { ResearchMaterialPresenter } from '@infra/http/presenters/research-material-presenter'
import { projectRepository, researchMaterialRepository } from '@infra/http/repositories'
import {
  researchMaterialsParamsSchema,
  researchMaterialsQuerySchema,
} from '@infra/http/routes/research-material/research-material-schemas'

const listResearchMaterialsUseCase = new ListResearchMaterialsUseCase({
  project: projectRepository,
  researchMaterial: researchMaterialRepository,
})

export async function listResearchMaterials(request: Request, response: Response, next: NextFunction) {
  try {
    const params = researchMaterialsParamsSchema.parse(request.params)
    const query = researchMaterialsQuerySchema.parse(request.query)
    const page = await listResearchMaterialsUseCase.execute({
      projectId: params.id,
      research: params.research,
      kind: query.kind,
      offset: query.offset,
    })

    return response.status(HttpStatus.OK).json({
      items: page.items.map((item) => ResearchMaterialPresenter.toListItemHttp(item)),
      total: page.total,
    })
  } catch (error) {
    next(error)
  }
}
