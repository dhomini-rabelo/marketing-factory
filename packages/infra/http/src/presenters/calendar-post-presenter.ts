import type { Serialize } from '@domain/base'
import type { CalendarPost } from '@domain/projects'

export type CalendarPostHttp = Omit<Serialize<CalendarPost>, 'projectId'>

export class CalendarPostPresenter {
  static toHttp(post: CalendarPost): CalendarPostHttp {
    return {
      date: post.date,
      title: post.title,
      content: post.content,
      updatedAt: post.updatedAt.toISOString(),
    }
  }
}
