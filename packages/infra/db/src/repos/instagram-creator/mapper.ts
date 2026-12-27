import { createID } from '@domain/base'
import {
  InstagramAccountType,
  InstagramCreator,
  InstagramCreatorArea,
  InstagramCreatorConnection,
  InstagramCreatorConnectionKind,
  InstagramCreatorFollowers,
  InstagramCreatorFoundThrough,
  InstagramCreatorFoundThroughKind,
  InstagramLanguage,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type InstagramCreatorRecord = {
  collectionId: string
  handle: string
  language: string
  data: string
  notMeasured: string
}

type Stored<Value, DateField extends keyof Value> = Omit<Value, DateField> &
  Record<DateField, string>

type StoredCreatorData = {
  readAt: string
  accountType: string | null
  area: string | null
  areaDetail: string | null
  audience: string | null
  profileUnavailable: boolean | null
  followers: Stored<InstagramCreatorFollowers, 'readAt'> | null
  foundThrough: Stored<InstagramCreatorFoundThrough, 'foundAt'>[]
  connections: Stored<InstagramCreatorConnection, 'readAt'>[] | null
  hasPartnershipNotice: boolean | null
}

export class InstagramCreatorMapper {
  static toDomain(record: InstagramCreatorRecord): InstagramCreator {
    const data = JSON.parse(record.data) as StoredCreatorData

    return {
      collectionId: createID(record.collectionId),
      handle: record.handle,
      language: toEnumMember(InstagramLanguage, record.language),
      readAt: new Date(data.readAt),
      accountType:
        data.accountType === null ? null : toEnumMember(InstagramAccountType, data.accountType),
      area: data.area === null ? null : toEnumMember(InstagramCreatorArea, data.area),
      areaDetail: data.areaDetail,
      audience: data.audience,
      profileUnavailable: data.profileUnavailable,
      followers:
        data.followers === null
          ? null
          : { ...data.followers, readAt: new Date(data.followers.readAt) },
      foundThrough: data.foundThrough.map((found) => ({
        ...found,
        kind: toEnumMember(InstagramCreatorFoundThroughKind, found.kind),
        foundAt: new Date(found.foundAt),
      })),
      connections:
        data.connections?.map((connection) => ({
          ...connection,
          kind: toEnumMember(InstagramCreatorConnectionKind, connection.kind),
          readAt: new Date(connection.readAt),
        })) ?? null,
      hasPartnershipNotice: data.hasPartnershipNotice,
      notMeasured: JSON.parse(record.notMeasured) as Record<string, string>,
    }
  }

  static toPersistence(creator: InstagramCreator): InstagramCreatorRecord {
    const { collectionId, handle, language, notMeasured, ...data } = creator

    return {
      collectionId: collectionId.toValue(),
      handle,
      language,
      data: JSON.stringify(data),
      notMeasured: JSON.stringify(notMeasured),
    }
  }
}
