import { ID } from '@domain/base'
import { YoutubeCollectionRepository } from '@domain/competitor-analysis/application/repositories/youtube-collection'
import { YoutubeCollection } from '@domain/competitor-analysis/enterprise/entities/youtube-collection'

export class InMemoryYoutubeCollectionRepository extends YoutubeCollectionRepository {
  public items: YoutubeCollection[] = []

  async replaceForProject(
    collection: YoutubeCollection,
  ): Promise<{ collection: YoutubeCollection; wasCreated: boolean }> {
    const index = this.items.findIndex((item) => item.props.projectId.isEqual(collection.props.projectId))

    if (index === -1) {
      this.items.push(collection)
      return { collection, wasCreated: true }
    }

    const replaced = YoutubeCollection.reference(this.items[index].id, collection.props)
    this.items[index] = replaced

    return { collection: replaced, wasCreated: false }
  }

  async findByProject(projectId: ID): Promise<YoutubeCollection | null> {
    return this.items.find((item) => item.props.projectId.isEqual(projectId)) ?? null
  }
}
