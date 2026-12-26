import type { NextFunction, Request, Response } from 'express'
import { MarkCalendarPostUseCase } from '@domain/projects'
import { HttpStatus } from '@modules/utils'
import { calendarPostRepository, documentRepository, projectRepository } from '@infra/http/repositories'
import {
  calendarProjectParamsSchema,
  markCalendarPostBodySchema,
} from '@infra/http/routes/calendar/calendar-schemas'

const markCalendarPostUseCase = new MarkCalendarPostUseCase({
  project: projectRepository,
  document: documentRepository,
  calendarPost: calendarPostRepository,
})

export async function markCalendarPost(request: Request, response: Response, next: NextFunction) {
  try {
    const post = await markCalendarPostUseCase.execute({
      projectId: calendarProjectParamsSchema.parse(request.params).id,
      ...markCalendarPostBodySchema.parse(request.body ?? {}),
    })

    return response.status(HttpStatus.OK).json(post)
  } catch (error) {
    next(error)
  }
}
