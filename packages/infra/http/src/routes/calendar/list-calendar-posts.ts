import type { NextFunction, Request, Response } from 'express'
import { ListCalendarPostsUseCase } from '@domain/projects'
import { HttpStatus } from '@modules/utils'
import { CalendarPostPresenter } from '@infra/http/presenters/calendar-post-presenter'
import { calendarPostRepository, postImageRepository, projectRepository } from '@infra/http/repositories'
import { calendarProjectParamsSchema } from '@infra/http/routes/calendar/calendar-schemas'

const listCalendarPostsUseCase = new ListCalendarPostsUseCase({
  project: projectRepository,
  calendarPost: calendarPostRepository,
  postImage: postImageRepository,
})

export async function listCalendarPosts(request: Request, response: Response, next: NextFunction) {
  try {
    const posts = await listCalendarPostsUseCase.execute({
      projectId: calendarProjectParamsSchema.parse(request.params).id,
    })

    return response
      .status(HttpStatus.OK)
      .json({ posts: posts.map((post) => CalendarPostPresenter.toHttp(post)) })
  } catch (error) {
    next(error)
  }
}
