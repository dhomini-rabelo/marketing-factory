import type { NextFunction, Request, Response } from 'express'
import { createID } from '@domain/base'
import { SaveResearchMaterialsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { projectRepository, researchMaterialRepository } from '@infra/http/repositories'
import { ResearchSchemaError } from '@infra/http/routes/research/research-schema-error'
import {
  researchMaterialsBodySchema,
  researchMaterialsParamsSchema,
} from '@infra/http/routes/research-material/research-material-schemas'

const saveResearchMaterialsUseCase = new SaveResearchMaterialsUseCase({
  project: projectRepository,
  researchMaterial: researchMaterialRepository,
})

export async function saveResearchMaterials(request: Request, response: Response, next: NextFunction) {
  try {
    const params = researchMaterialsParamsSchema.parse(request.params)
    const body = researchMaterialsBodySchema.safeParse(request.body ?? {})

    if (!body.success) {
      await projectRepository.getOrThrow(createID(params.id))

      throw new ResearchSchemaError(body.error)
    }

    const result = await saveResearchMaterialsUseCase.execute({
      projectId: params.id,
      research: params.research,
      items: body.data.items,
    })

    return response.status(HttpStatus.OK).json(result)
  } catch (error) {
    next(error)
  }
}
