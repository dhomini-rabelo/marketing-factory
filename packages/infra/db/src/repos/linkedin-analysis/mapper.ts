import { createID } from '@domain/base'
import { LinkedinAnalysis, LinkedinAnalysisPayload } from '@domain/competitor-analysis'

export type LinkedinAnalysisRecord = {
  id: string
  projectId: string
  analyzedAt: string
  collectedAt: string
  savedAt: string
  data: string
}

export class LinkedinAnalysisMapper {
  static toPersistence(analysis: LinkedinAnalysis): LinkedinAnalysisRecord {
    const { props } = analysis

    return {
      id: analysis.id.toValue(),
      projectId: props.projectId.toValue(),
      analyzedAt: props.data.analyzedAt,
      collectedAt: props.data.collectedAt,
      savedAt: props.savedAt,
      data: JSON.stringify(props.data),
    }
  }

  static toDomain(record: LinkedinAnalysisRecord): LinkedinAnalysis {
    return LinkedinAnalysis.reference(createID(record.id), {
      projectId: createID(record.projectId),
      savedAt: record.savedAt,
      data: JSON.parse(record.data) as LinkedinAnalysisPayload,
    })
  }
}
