import type { NextFunction, Request, Response } from 'express'
import { GetLinkedinCompetitorUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { LinkedinCompetitorPresenter } from '@infra/http/presenters/linkedin-competitor-presenter'
import {
  competitorRepository,
  linkedinCompetitorRepository,
  projectRepository,
} from '@infra/http/repositories'
import { linkedinCompetitorParamsSchema } from '@infra/http/routes/linkedin/linkedin-schemas'

const getLinkedinCompetitorUseCase = new GetLinkedinCompetitorUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  linkedinCompetitor: linkedinCompetitorRepository,
})

export async function getLinkedinCompetitor(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = linkedinCompetitorParamsSchema.parse(request.params)
    const result = await getLinkedinCompetitorUseCase.execute({
      projectId: params.id,
      name: params.name,
    })

    return response.status(HttpStatus.OK).json(LinkedinCompetitorPresenter.toHttp(result))
  } catch (error) {
    next(error)
  }
}
