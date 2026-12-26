import { ID } from '@domain/base'
import { PostImage, PostImageKey, PostImageSummary } from '@domain/projects/enterprise/entities/post-image'

export abstract class PostImageRepository {
  abstract save(image: PostImage): Promise<void>
  abstract getOrThrow(key: PostImageKey): Promise<PostImage>
  abstract listByProject(projectId: ID): Promise<PostImageSummary[]>
}
