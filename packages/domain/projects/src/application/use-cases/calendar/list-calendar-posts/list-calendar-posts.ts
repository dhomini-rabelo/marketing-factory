import { UseCase, createID } from '@domain/base'
import type { ProjectsRepos } from '@domain/projects/application/types/repositories'
import { CalendarPost } from '@domain/projects/enterprise/entities/calendar-post'

interface Payload {
  projectId: string
}

type Response = CalendarPost[]

export class ListCalendarPostsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<ProjectsRepos, 'project' | 'calendarPost'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    return this.repos.calendarPost.listByProject(projectId)
  }
}
