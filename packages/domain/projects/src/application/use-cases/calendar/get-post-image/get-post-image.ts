import { UseCase, createID } from '@domain/base'
import type { ProjectsRepos } from '@domain/projects/application/types/repositories'
import { PostImage } from '@domain/projects/enterprise/entities/post-image'

interface Payload {
  projectId: string
  date: string
  title: string
  slot: number
}

type Response = Pick<PostImage, 'mime' | 'data'>

export class GetCalendarPostImageUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<ProjectsRepos, 'project' | 'postImage'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const image = await this.repos.postImage.getOrThrow({ ...payload, projectId })

    return { mime: image.mime, data: image.data }
  }
}
