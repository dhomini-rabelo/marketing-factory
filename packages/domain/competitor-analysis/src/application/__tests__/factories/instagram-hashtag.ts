import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramHashtag,
  InstagramHashtagStatus,
} from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

export function makeInstagramHashtag(overrides: Partial<InstagramHashtag> = {}): InstagramHashtag {
  return {
    collectionId: createID(),
    tag: some.string(),
    topic: some.valueBetween(...Object.values(InstagramTopic)),
    language: InstagramLanguage.ENGLISH,
    status: InstagramHashtagStatus.APPROVED,
    reason: null,
    ...overrides,
  }
}
