import { createID } from '@domain/base'
import {
  InstagramFormat,
  InstagramHashtag,
  InstagramHashtagStatus,
  InstagramLanguage,
  InstagramLink,
  InstagramLinkOrigin,
  InstagramOpenedVideo,
  InstagramPlace,
  InstagramProfile,
  InstagramSession,
  InstagramSessionPage,
  InstagramTopic,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type InstagramSessionRecord = {
  collectionId: string
  step: number
  number: number
  readAt: string
  latestReadAt: string
  notice: string | null
  missing: string
  notMeasured: string
  recordCount: number
}

export type InstagramSessionPageRecord = {
  collectionId: string
  step: number
  sessionNumber: number
  number: number
  url: string
  place: string
}

export type InstagramProfileRecord = {
  collectionId: string
  handle: string
  competitorId: string | null
  confirmationEvidence: string | null
  language: string | null
  followers: number | null
  followersReadAt: string | null
  followersSource: string | null
  notMeasured: string
}

export type InstagramHashtagRecord = {
  collectionId: string
  tag: string
  topic: string
  language: string | null
  status: string
  reason: string | null
}

export type InstagramLinkRecord = {
  collectionId: string
  origin: string
  source: string
  code: string
  position: number
  format: string
  videoTabViews: number | null
  videoTabViewsReason: string | null
  readAt: string
  openedVideo: string | null
}

type StoredOpenedVideo = Omit<InstagramOpenedVideo, 'likesReadAt' | 'commentsReadAt'> & {
  likesReadAt: string | null
  commentsReadAt: string | null
}

function toLanguage(value: string | null): InstagramLanguage | null {
  return value === null ? null : toEnumMember(InstagramLanguage, value)
}

function toDate(value: string | null): Date | null {
  return value === null ? null : new Date(value)
}

export class InstagramSessionMapper {
  static toDomain(record: InstagramSessionRecord): InstagramSession {
    return {
      ...record,
      collectionId: createID(record.collectionId),
      readAt: new Date(record.readAt),
      latestReadAt: new Date(record.latestReadAt),
      missing: JSON.parse(record.missing),
      notMeasured: JSON.parse(record.notMeasured),
    }
  }

  static toPersistence(session: InstagramSession): InstagramSessionRecord {
    return {
      ...session,
      collectionId: session.collectionId.toValue(),
      readAt: session.readAt.toISOString(),
      latestReadAt: session.latestReadAt.toISOString(),
      missing: JSON.stringify(session.missing),
      notMeasured: JSON.stringify(session.notMeasured),
    }
  }
}

export class InstagramSessionPageMapper {
  static toDomain(record: InstagramSessionPageRecord): InstagramSessionPage {
    return {
      ...record,
      collectionId: createID(record.collectionId),
      place: toEnumMember(InstagramPlace, record.place),
    }
  }

  static toPersistence(page: InstagramSessionPage): InstagramSessionPageRecord {
    return { ...page, collectionId: page.collectionId.toValue() }
  }
}

export class InstagramProfileMapper {
  static toDomain(record: InstagramProfileRecord): InstagramProfile {
    return {
      ...record,
      collectionId: createID(record.collectionId),
      competitorId: record.competitorId === null ? null : createID(record.competitorId),
      language: toLanguage(record.language),
      followersReadAt: toDate(record.followersReadAt),
      notMeasured: JSON.parse(record.notMeasured),
    }
  }

  static toPersistence(profile: InstagramProfile): InstagramProfileRecord {
    return {
      ...profile,
      collectionId: profile.collectionId.toValue(),
      competitorId: profile.competitorId?.toValue() ?? null,
      followersReadAt: profile.followersReadAt?.toISOString() ?? null,
      notMeasured: JSON.stringify(profile.notMeasured),
    }
  }
}

export class InstagramHashtagMapper {
  static toDomain(record: InstagramHashtagRecord): InstagramHashtag {
    return {
      ...record,
      collectionId: createID(record.collectionId),
      topic: toEnumMember(InstagramTopic, record.topic),
      language: toLanguage(record.language),
      status: toEnumMember(InstagramHashtagStatus, record.status),
    }
  }

  static toPersistence(hashtag: InstagramHashtag): InstagramHashtagRecord {
    return { ...hashtag, collectionId: hashtag.collectionId.toValue() }
  }
}

export class InstagramLinkMapper {
  static toDomain(record: InstagramLinkRecord): InstagramLink {
    return {
      ...record,
      collectionId: createID(record.collectionId),
      origin: toEnumMember(InstagramLinkOrigin, record.origin),
      format: toEnumMember(InstagramFormat, record.format),
      readAt: new Date(record.readAt),
      openedVideo: InstagramLinkMapper.toOpenedVideo(record.openedVideo),
    }
  }

  static toPersistence(link: InstagramLink): InstagramLinkRecord {
    return {
      ...link,
      collectionId: link.collectionId.toValue(),
      readAt: link.readAt.toISOString(),
      openedVideo: link.openedVideo === null ? null : JSON.stringify(link.openedVideo),
    }
  }

  private static toOpenedVideo(value: string | null): InstagramOpenedVideo | null {
    if (value === null) {
      return null
    }

    const stored: StoredOpenedVideo = JSON.parse(value)

    return {
      ...stored,
      likesReadAt: toDate(stored.likesReadAt),
      commentsReadAt: toDate(stored.commentsReadAt),
    }
  }
}
