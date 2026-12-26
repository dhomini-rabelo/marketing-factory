import type { NextFunction, Request, Response } from 'express'
import { GetLinkedinAnalysisUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { LinkedinAnalysisPresenter } from '@infra/http/presenters/linkedin-analysis-presenter'
import { linkedinAnalysisRepository, projectRepository } from '@infra/http/repositories'
import { linkedinProjectParamsSchema } from '@infra/http/routes/linkedin/linkedin-schemas'

const getLinkedinAnalysisUseCase = new GetLinkedinAnalysisUseCase({
  project: projectRepository,
  linkedinAnalysis: linkedinAnalysisRepository,
})

export async function getLinkedinAnalysis(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = linkedinProjectParamsSchema.parse(request.params)
    const result = await getLinkedinAnalysisUseCase.execute({ projectId: params.id })

    return response.status(HttpStatus.OK).json(LinkedinAnalysisPresenter.toHttp(result))
  } catch (error) {
    next(error)
  }
}
