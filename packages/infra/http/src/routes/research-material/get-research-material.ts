import type { NextFunction, Request, Response } from 'express'
import { GetResearchMaterialUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { ResearchMaterialPresenter } from '@infra/http/presenters/research-material-presenter'
import { projectRepository, researchMaterialRepository } from '@infra/http/repositories'
import { researchMaterialParamsSchema } from '@infra/http/routes/research-material/research-material-schemas'

const getResearchMaterialUseCase = new GetResearchMaterialUseCase({
  project: projectRepository,
  researchMaterial: researchMaterialRepository,
})

export async function getResearchMaterial(request: Request, response: Response, next: NextFunction) {
  try {
    const params = researchMaterialParamsSchema.parse(request.params)
    const material = await getResearchMaterialUseCase.execute({
      projectId: params.id,
      research: params.research,
      materialId: params.materialId,
    })

    return response.status(HttpStatus.OK).json(ResearchMaterialPresenter.toHttp(material))
  } catch (error) {
    next(error)
  }
}
