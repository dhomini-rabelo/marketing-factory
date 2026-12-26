import { ID } from '@domain/base'
import { CalendarPostRepository } from '@domain/projects/application/repositories/calendar-post'
import { CalendarPost } from '@domain/projects/enterprise/entities/calendar-post'

export class InMemoryCalendarPostRepository extends CalendarPostRepository {
  public items: CalendarPost[] = []

  async save(post: CalendarPost): Promise<void> {
    const existing = this.items.find((item) => this.isSamePost(item, post))

    if (!existing) {
      this.items.push(post)
      return
    }

    this.items[this.items.indexOf(existing)] = post
  }

  async listByProject(projectId: ID): Promise<CalendarPost[]> {
    return this.items
      .filter((item) => item.projectId.isEqual(projectId))
      .sort((first, second) => first.date.localeCompare(second.date))
  }

  private isSamePost(first: CalendarPost, second: CalendarPost): boolean {
    return (
      first.projectId.isEqual(second.projectId) &&
      first.date === second.date &&
      first.title === second.title
    )
  }
}
