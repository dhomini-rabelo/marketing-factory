import { createID, Serialize } from '@domain/base'
import { CalendarPost } from '@domain/projects'

export type CalendarPostRecord = Serialize<CalendarPost>

export class CalendarPostMapper {
  static toPersistence(post: CalendarPost): CalendarPostRecord {
    return {
      projectId: post.projectId.toValue(),
      date: post.date,
      title: post.title,
      content: post.content,
      updatedAt: post.updatedAt.toISOString(),
    }
  }

  static toDomain(record: CalendarPostRecord): CalendarPost {
    return {
      projectId: createID(record.projectId),
      date: record.date,
      title: record.title,
      content: record.content,
      updatedAt: new Date(record.updatedAt),
    }
  }
}
