import type { CalendarPostRepository } from '@domain/projects/application/repositories/calendar-post'
import type { DocumentRepository } from '@domain/projects/application/repositories/document'
import type { PostImageRepository } from '@domain/projects/application/repositories/post-image'
import type { ProjectRepository } from '@domain/projects/application/repositories/project'

export type ProjectsRepos = {
  project: ProjectRepository
  document: DocumentRepository
  calendarPost: CalendarPostRepository
  postImage: PostImageRepository
}
