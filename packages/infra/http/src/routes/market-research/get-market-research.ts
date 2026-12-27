import type { NextFunction, Request, Response } from 'express'
import { GetMarketResearchUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { MarketResearchPresenter } from '@infra/http/presenters/market-research-presenter'
import { marketResearchRepository, projectRepository } from '@infra/http/repositories'
import { marketResearchParamsSchema } from '@infra/http/routes/market-research/market-research-schemas'

const getMarketResearchUseCase = new GetMarketResearchUseCase({
  project: projectRepository,
  marketResearch: marketResearchRepository,
})

export async function getMarketResearch(request: Request, response: Response, next: NextFunction) {
  try {
    const params = marketResearchParamsSchema.parse(request.params)
    const result = await getMarketResearchUseCase.execute({ projectId: params.id })

    return response
      .status(HttpStatus.OK)
      .json(MarketResearchPresenter.toHttp({ projectId: params.id, ...result }))
  } catch (error) {
    next(error)
  }
}
