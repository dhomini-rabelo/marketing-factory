import { createID } from '@domain/base'
import { YoutubeCollection, YoutubeCollectionDocument } from '@domain/competitor-analysis'

export type YoutubeCollectionRecord = {
  id: string
  projectId: string
  collectedAt: string
  data: string
}

export class YoutubeCollectionMapper {
  static toPersistence(collection: YoutubeCollection): YoutubeCollectionRecord {
    return {
      id: collection.id.toValue(),
      projectId: collection.props.projectId.toValue(),
      collectedAt: collection.props.document.collectedAt,
      data: JSON.stringify(collection.props.document),
    }
  }

  static toDomain(record: YoutubeCollectionRecord): YoutubeCollection {
    return YoutubeCollection.reference(createID(record.id), {
      projectId: createID(record.projectId),
      document: JSON.parse(record.data) as YoutubeCollectionDocument,
    })
  }
}
