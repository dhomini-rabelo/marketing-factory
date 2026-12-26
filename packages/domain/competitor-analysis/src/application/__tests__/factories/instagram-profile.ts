import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramLanguage,
  InstagramProfile,
} from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

export function makeInstagramProfile(overrides: Partial<InstagramProfile> = {}): InstagramProfile {
  const handle = some.string()

  return {
    collectionId: createID(),
    handle,
    competitorId: null,
    confirmationEvidence: null,
    language: InstagramLanguage.ENGLISH,
    followers: 56700,
    followersReadAt: new Date('2026-12-26'),
    followersSource: `https://www.instagram.com/${handle}/`,
    notMeasured: {},
    ...overrides,
  }
}
