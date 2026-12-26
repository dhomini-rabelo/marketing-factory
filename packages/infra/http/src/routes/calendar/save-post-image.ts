import type { NextFunction, Request, Response } from 'express'
import { SaveCalendarPostImageUseCase } from '@domain/projects'
import { HttpStatus } from '@modules/utils'
import { documentRepository, postImageRepository, projectRepository } from '@infra/http/repositories'
import { calendarProjectParamsSchema, postImageQuerySchema } from '@infra/http/routes/calendar/calendar-schemas'

const saveCalendarPostImageUseCase = new SaveCalendarPostImageUseCase({
  project: projectRepository,
  document: documentRepository,
  postImage: postImageRepository,
})

export async function saveCalendarPostImage(request: Request, response: Response, next: NextFunction) {
  try {
    const image = await saveCalendarPostImageUseCase.execute({
      projectId: calendarProjectParamsSchema.parse(request.params).id,
      ...postImageQuerySchema.parse(request.query),
      mime: readMime(request),
      data: Buffer.isBuffer(request.body) ? request.body : new Uint8Array(),
    })

    return response.status(HttpStatus.CREATED).json(image)
  } catch (error) {
    next(error)
  }
}

function readMime(request: Request): string {
  return (request.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase()
}
