import { createID } from '@domain/base'
import { InstagramCollection, InstagramOpenedBy } from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type InstagramCollectionRecord = {
  id: string
  projectId: string
  startedAt: string
  stepOneStartedAt: string | null
  openedBy: `${InstagramOpenedBy}`
  createdAt: string
}

export class InstagramCollectionMapper {
  static toDomain(record: InstagramCollectionRecord): InstagramCollection {
    return InstagramCollection.reference(createID(record.id), {
      projectId: createID(record.projectId),
      startedAt: new Date(record.startedAt),
      stepOneStartedAt: record.stepOneStartedAt ? new Date(record.stepOneStartedAt) : null,
      openedBy: toEnumMember(InstagramOpenedBy, record.openedBy),
      createdAt: new Date(record.createdAt),
    })
  }

  static toPersistence(collection: InstagramCollection): InstagramCollectionRecord {
    const { props } = collection

    return {
      id: collection.id.toValue(),
      projectId: props.projectId.toValue(),
      startedAt: props.startedAt.toISOString(),
      stepOneStartedAt: props.stepOneStartedAt?.toISOString() ?? null,
      openedBy: props.openedBy,
      createdAt: props.createdAt.toISOString(),
    }
  }
}
