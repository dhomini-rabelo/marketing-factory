import { ID } from '@domain/base'
import { CalendarPost } from '@domain/projects/enterprise/entities/calendar-post'

export abstract class CalendarPostRepository {
  abstract save(post: CalendarPost): Promise<void>
  abstract listByProject(projectId: ID): Promise<CalendarPost[]>
}
