import { createID } from '@domain/base'
import {
  InstagramAccountType,
  InstagramClaudeReading,
  InstagramFormat,
  InstagramLanguage,
  InstagramPost,
  InstagramPostFacts,
  InstagramPostTopic,
  InstagramPublishedAtSource,
  InstagramTopic,
  InstagramTopicOrigin,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type InstagramPostRecord = {
  collectionId: string
  code: string
  link: string
  account: string | null
  publishedAt: string
  publishedAtSource: string
  format: string
  language: string | null
  readAt: string
  unavailableSince: string | null
  data: string
  notMeasured: string
}

export type InstagramPostTopicRecord = {
  collectionId: string
  code: string
  topic: string
  confirmed: number
  reason: string
  origin: string
  source: string
}

type StoredPostData = {
  accountType: string | null
  facts: Omit<InstagramPostFacts, 'asksForWordComment'> &
    Partial<Pick<InstagramPostFacts, 'asksForWordComment'>>
  claudeReading: InstagramClaudeReading
  followersReadAt: string | null
  publicPageViewsReadAt: string | null
  likesReadAt: string | null
  commentsReadAt: string | null
}

function toDate(value: string | null): Date | null {
  return value === null ? null : new Date(value)
}

export class InstagramPostMapper {
  static toDomain(record: InstagramPostRecord): InstagramPost {
    const data = JSON.parse(record.data) as StoredPostData

    return {
      collectionId: createID(record.collectionId),
      code: record.code,
      link: record.link,
      account: record.account,
      accountType:
        data.accountType === null ? null : toEnumMember(InstagramAccountType, data.accountType),
      language: record.language === null ? null : toEnumMember(InstagramLanguage, record.language),
      publishedAt: new Date(record.publishedAt),
      publishedAtSource: toEnumMember(InstagramPublishedAtSource, record.publishedAtSource),
      format: toEnumMember(InstagramFormat, record.format),
      readAt: new Date(record.readAt),
      unavailableSince: toDate(record.unavailableSince),
      facts: { ...data.facts, asksForWordComment: data.facts.asksForWordComment ?? null },
      claudeReading: data.claudeReading,
      followersReadAt: toDate(data.followersReadAt),
      publicPageViewsReadAt: toDate(data.publicPageViewsReadAt),
      likesReadAt: toDate(data.likesReadAt),
      commentsReadAt: toDate(data.commentsReadAt),
      notMeasured: JSON.parse(record.notMeasured) as Record<string, string>,
    }
  }

  static toPersistence(post: InstagramPost): InstagramPostRecord {
    return {
      collectionId: post.collectionId.toValue(),
      code: post.code,
      link: post.link,
      account: post.account,
      publishedAt: post.publishedAt.toISOString(),
      publishedAtSource: post.publishedAtSource,
      format: post.format,
      language: post.language,
      readAt: post.readAt.toISOString(),
      unavailableSince: post.unavailableSince?.toISOString() ?? null,
      data: JSON.stringify({
        accountType: post.accountType,
        facts: post.facts,
        claudeReading: post.claudeReading,
        followersReadAt: post.followersReadAt,
        publicPageViewsReadAt: post.publicPageViewsReadAt,
        likesReadAt: post.likesReadAt,
        commentsReadAt: post.commentsReadAt,
      }),
      notMeasured: JSON.stringify(post.notMeasured),
    }
  }
}

export class InstagramPostTopicMapper {
  static toDomain(record: InstagramPostTopicRecord): InstagramPostTopic {
    return {
      collectionId: createID(record.collectionId),
      code: record.code,
      topic: toEnumMember(InstagramTopic, record.topic),
      confirmed: record.confirmed === 1,
      reason: record.reason,
      origin: toEnumMember(InstagramTopicOrigin, record.origin),
      source: record.source,
    }
  }

  static toPersistence(topic: InstagramPostTopic): InstagramPostTopicRecord {
    return {
      ...topic,
      collectionId: topic.collectionId.toValue(),
      confirmed: topic.confirmed ? 1 : 0,
    }
  }
}
