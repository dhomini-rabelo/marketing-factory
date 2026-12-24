import { UseCase, createID } from '@domain/base'
import type { ProjectsRepos } from '@domain/projects/application/types/repositories'
import { CalendarPost } from '@domain/projects/enterprise/entities/calendar-post'
import { PostImageSummary } from '@domain/projects/enterprise/entities/post-image'

interface Payload {
  projectId: string
}

export type CalendarPostWithImages = CalendarPost & { images: PostImageSummary[] }

type Response = CalendarPostWithImages[]

export class ListCalendarPostsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<ProjectsRepos, 'project' | 'calendarPost' | 'postImage'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const posts = await this.repos.calendarPost.listByProject(projectId)
    const images = await this.repos.postImage.listByProject(projectId)

    return posts.map((post) => ({
      ...post,
      images: images.filter((image) => image.date === post.date && image.title === post.title),
    }))
  }
}
