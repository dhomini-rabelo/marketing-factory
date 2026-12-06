import { createID } from '@domain/base'
import {
  LinkedinCompetitorData,
  LinkedinCompetitorPayload,
} from '@domain/competitor-analysis'

export type LinkedinCompetitorRecord = {
  id: string
  projectId: string
  normalizedName: string
  name: string
  collectedAt: string
  status: string
  followers: number | null
  postCount: number
  data: string
}

export class LinkedinCompetitorMapper {
  static toPersistence(competitor: LinkedinCompetitorData): LinkedinCompetitorRecord {
    const { props } = competitor

    return {
      id: competitor.id.toValue(),
      projectId: props.projectId.toValue(),
      normalizedName: props.normalizedName,
      name: props.name,
      collectedAt: props.data.collectedAt,
      status: props.data.status,
      followers: props.data.followers,
      postCount: props.data.posts.length,
      data: JSON.stringify(props.data),
    }
  }

  static toDomain(record: LinkedinCompetitorRecord): LinkedinCompetitorData {
    return LinkedinCompetitorData.reference(createID(record.id), {
      projectId: createID(record.projectId),
      name: record.name,
      normalizedName: record.normalizedName,
      data: JSON.parse(record.data) as LinkedinCompetitorPayload,
    })
  }
}
