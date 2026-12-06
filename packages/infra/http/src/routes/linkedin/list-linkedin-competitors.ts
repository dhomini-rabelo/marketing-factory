import type { NextFunction, Request, Response } from 'express'
import { ListLinkedinCompetitorsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { LinkedinCompetitorPresenter } from '@infra/http/presenters/linkedin-competitor-presenter'
import {
  competitorRepository,
  linkedinCompetitorRepository,
  projectRepository,
} from '@infra/http/repositories'
import { linkedinProjectParamsSchema } from '@infra/http/routes/linkedin/linkedin-schemas'

const listLinkedinCompetitorsUseCase = new ListLinkedinCompetitorsUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  linkedinCompetitor: linkedinCompetitorRepository,
})

export async function listLinkedinCompetitors(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = linkedinProjectParamsSchema.parse(request.params)
    const summaries = await listLinkedinCompetitorsUseCase.execute({ projectId: params.id })

    return response.status(HttpStatus.OK).json({
      competitors: summaries.map((summary) => LinkedinCompetitorPresenter.toSummaryHttp(summary)),
    })
  } catch (error) {
    next(error)
  }
}
