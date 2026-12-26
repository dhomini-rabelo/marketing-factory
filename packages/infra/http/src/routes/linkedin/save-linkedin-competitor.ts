import type { NextFunction, Request, Response } from 'express'
import { SaveLinkedinCompetitorUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { LinkedinCompetitorPresenter } from '@infra/http/presenters/linkedin-competitor-presenter'
import {
  competitorRepository,
  linkedinCompetitorRepository,
  projectRepository,
} from '@infra/http/repositories'
import {
  linkedinCompetitorBodySchema,
  linkedinCompetitorParamsSchema,
} from '@infra/http/routes/linkedin/linkedin-schemas'

const saveLinkedinCompetitorUseCase = new SaveLinkedinCompetitorUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  linkedinCompetitor: linkedinCompetitorRepository,
})

export async function saveLinkedinCompetitor(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = linkedinCompetitorParamsSchema.parse(request.params)
    const data = linkedinCompetitorBodySchema.parse(request.body ?? {})

    const result = await saveLinkedinCompetitorUseCase.execute({
      projectId: params.id,
      name: params.name,
      data,
    })
    const status = result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(LinkedinCompetitorPresenter.toHttp(result.data))
  } catch (error) {
    next(error)
  }
}
