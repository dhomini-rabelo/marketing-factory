import { createID } from '@domain/base'
import { TiktokRound, TiktokRoundData } from '@domain/competitor-analysis'

export type TiktokRoundRecord = {
  id: string
  projectId: string
  collectedAt: string
  createdAt: string
  savedAt: string
  data: string
}

export class TiktokRoundMapper {
  static toPersistence(round: TiktokRound): TiktokRoundRecord {
    const { props } = round

    return {
      id: round.id.toValue(),
      projectId: props.projectId.toValue(),
      collectedAt: props.data.collectedAt,
      createdAt: props.createdAt.toISOString(),
      savedAt: props.savedAt.toISOString(),
      data: JSON.stringify(props.data),
    }
  }

  static toDomain(record: TiktokRoundRecord): TiktokRound {
    return TiktokRound.reference(createID(record.id), {
      projectId: createID(record.projectId),
      createdAt: new Date(record.createdAt),
      savedAt: new Date(record.savedAt),
      data: JSON.parse(record.data) as TiktokRoundData,
    })
  }
}
