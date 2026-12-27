import { createID } from '@domain/base'
import { YoutubeResearch, YoutubeResearchDocument } from '@domain/competitor-analysis'

export type YoutubeResearchRecord = {
  id: string
  projectId: string
  collectedAt: string
  data: string
}

export class YoutubeResearchMapper {
  static toPersistence(research: YoutubeResearch): YoutubeResearchRecord {
    return {
      id: research.id.toValue(),
      projectId: research.props.projectId.toValue(),
      collectedAt: research.props.document.collectedAt,
      data: JSON.stringify(research.props.document),
    }
  }

  static toDomain(record: YoutubeResearchRecord): YoutubeResearch {
    return YoutubeResearch.reference(createID(record.id), {
      projectId: createID(record.projectId),
      document: JSON.parse(record.data) as YoutubeResearchDocument,
    })
  }
}
