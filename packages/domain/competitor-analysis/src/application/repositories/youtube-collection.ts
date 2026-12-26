import { ID } from '@domain/base'
import { YoutubeCollection } from '@domain/competitor-analysis/enterprise/entities/youtube-collection'

export abstract class YoutubeCollectionRepository {
  abstract replaceForProject(
    collection: YoutubeCollection,
  ): Promise<{ collection: YoutubeCollection; wasCreated: boolean }>
  abstract findByProject(projectId: ID): Promise<YoutubeCollection | null>
}
