import type { NextFunction, Request, Response } from 'express'
import type { z } from 'zod'
import { createID } from '@domain/base'
import { SaveMarketResearchChapterUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { MarketResearchPresenter } from '@infra/http/presenters/market-research-presenter'
import {
  competitorRepository,
  marketResearchRepository,
  projectRepository,
} from '@infra/http/repositories'
import {
  marketResearchChapterBodySchema,
  marketResearchChapterParamsSchema,
} from '@infra/http/routes/market-research/market-research-schemas'
import { ResearchSchemaError } from '@infra/http/routes/research/research-schema-error'

const saveMarketResearchChapterUseCase = new SaveMarketResearchChapterUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  marketResearch: marketResearchRepository,
})

export async function saveMarketResearchChapter(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = parseOrThrow(marketResearchChapterParamsSchema, request.params)
    const body = marketResearchChapterBodySchema(params.chapterId).safeParse(request.body ?? {})

    if (!body.success) {
      await projectRepository.getOrThrow(createID(params.id))

      throw new ResearchSchemaError(body.error)
    }

    const result = await saveMarketResearchChapterUseCase.execute({
      projectId: params.id,
      chapterId: params.chapterId,
      ...body.data,
    })
    const status = result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(MarketResearchPresenter.toSavedHttp(result.chapter))
  } catch (error) {
    next(error)
  }
}

function parseOrThrow<Schema extends z.ZodType>(schema: Schema, value: unknown): z.infer<Schema> {
  const parsed = schema.safeParse(value)

  if (!parsed.success) {
    throw new ResearchSchemaError(parsed.error)
  }

  return parsed.data
}
