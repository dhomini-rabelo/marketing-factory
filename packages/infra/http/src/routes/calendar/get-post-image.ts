import type { NextFunction, Request, Response } from 'express'
import { GetCalendarPostImageUseCase } from '@domain/projects'
import { HttpStatus } from '@modules/utils'
import { postImageRepository, projectRepository } from '@infra/http/repositories'
import { calendarProjectParamsSchema, postImageQuerySchema } from '@infra/http/routes/calendar/calendar-schemas'

const getCalendarPostImageUseCase = new GetCalendarPostImageUseCase({
  project: projectRepository,
  postImage: postImageRepository,
})

export async function getCalendarPostImage(request: Request, response: Response, next: NextFunction) {
  try {
    const image = await getCalendarPostImageUseCase.execute({
      projectId: calendarProjectParamsSchema.parse(request.params).id,
      ...postImageQuerySchema.parse(request.query),
    })

    return response.status(HttpStatus.OK).type(image.mime).send(Buffer.from(image.data))
  } catch (error) {
    next(error)
  }
}
