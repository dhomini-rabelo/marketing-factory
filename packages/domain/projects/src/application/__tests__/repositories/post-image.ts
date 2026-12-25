import { DangerErrors, DomainError, ID } from '@domain/base'
import { PostImageRepository } from '@domain/projects/application/repositories/post-image'
import { PostImage, PostImageKey, PostImageSummary } from '@domain/projects/enterprise/entities/post-image'

export class InMemoryPostImageRepository extends PostImageRepository {
  public items: PostImage[] = []

  async save(image: PostImage): Promise<void> {
    const existing = this.items.find((item) => this.isSameImage(item, image))

    if (!existing) {
      this.items.push(image)
      return
    }

    this.items[this.items.indexOf(existing)] = image
  }

  async getOrThrow(key: PostImageKey): Promise<PostImage> {
    const image = this.items.find((item) => this.isSameImage(item, key))

    if (!image) {
      throw new DomainError({
        code: 'IMAGE_NOT_FOUND',
        errorType: DangerErrors.NOT_FOUND,
        variables: [key.date, key.title, String(key.slot)],
      })
    }

    return image
  }

  async listByProject(projectId: ID): Promise<PostImageSummary[]> {
    return this.items
      .filter((item) => item.projectId.isEqual(projectId))
      .sort((first, second) => first.slot - second.slot)
      .map(({ data, updatedAt: _updatedAt, ...summary }) => ({ ...summary, size: data.byteLength }))
  }

  private isSameImage(first: PostImageKey, second: PostImageKey): boolean {
    return (
      first.projectId.isEqual(second.projectId) &&
      first.date === second.date &&
      first.title === second.title &&
      first.slot === second.slot
    )
  }
}
