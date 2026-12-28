import type { NextFunction, Request, Response } from 'express'
import { CountResearchMaterialsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { projectRepository, researchMaterialRepository } from '@infra/http/repositories'
import { researchMaterialsParamsSchema } from '@infra/http/routes/research-material/research-material-schemas'

const countResearchMaterialsUseCase = new CountResearchMaterialsUseCase({
  project: projectRepository,
  researchMaterial: researchMaterialRepository,
})

export async function countResearchMaterials(request: Request, response: Response, next: NextFunction) {
  try {
    const params = researchMaterialsParamsSchema.parse(request.params)
    const counts = await countResearchMaterialsUseCase.execute({
      projectId: params.id,
      research: params.research,
    })

    return response.status(HttpStatus.OK).json({ counts })
  } catch (error) {
    next(error)
  }
}
