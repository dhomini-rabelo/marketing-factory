import type { NextFunction, Request, Response } from 'express'
import { SaveLinkedinAnalysisUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { LinkedinAnalysisPresenter } from '@infra/http/presenters/linkedin-analysis-presenter'
import { linkedinAnalysisRepository, projectRepository } from '@infra/http/repositories'
import { linkedinAnalysisBodySchema } from '@infra/http/routes/linkedin/linkedin-analysis-schemas'
import { linkedinProjectParamsSchema } from '@infra/http/routes/linkedin/linkedin-schemas'

const saveLinkedinAnalysisUseCase = new SaveLinkedinAnalysisUseCase({
  project: projectRepository,
  linkedinAnalysis: linkedinAnalysisRepository,
})

export async function saveLinkedinAnalysis(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = linkedinProjectParamsSchema.parse(request.params)
    const data = linkedinAnalysisBodySchema.parse(request.body ?? {})

    const result = await saveLinkedinAnalysisUseCase.execute({ projectId: params.id, data })
    const status = result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(LinkedinAnalysisPresenter.toHttp(result.data))
  } catch (error) {
    next(error)
  }
}
