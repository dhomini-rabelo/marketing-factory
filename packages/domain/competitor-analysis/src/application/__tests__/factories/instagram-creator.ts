import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramCreator,
  InstagramCreatorArea,
  InstagramCreatorConnectionKind,
  InstagramCreatorFoundThroughKind,
} from '@domain/competitor-analysis/enterprise/entities/instagram-creator'
import { InstagramAccountType } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

export function makeInstagramCreator(
  overrides: Partial<InstagramCreator> = {},
): InstagramCreator {
  const readAt = new Date('2026-12-26T16:10:00-03:00')

  return {
    collectionId: createID(),
    handle: some.string().toLowerCase(),
    language: InstagramLanguage.ENGLISH,
    readAt,
    accountType: InstagramAccountType.CREATOR,
    area: InstagramCreatorArea.PRODUCTIVITY,
    areaDetail: some.string(),
    audience: some.string(),
    profileUnavailable: false,
    followers: {
      value: 56700,
      asPublished: '56,7 mil',
      readAt,
      sourceUrl: 'https://example.com/creators',
      dateOnSource: '2026-11',
      isInstagramOnly: true,
    },
    foundThrough: [
      {
        kind: InstagramCreatorFoundThroughKind.HASHTAG,
        source: some.string(),
        url: null,
        foundAt: readAt,
      },
    ],
    connections: [
      {
        kind: InstagramCreatorConnectionKind.COUPON,
        brand: some.string(),
        url: 'https://www.instagram.com/p/DgFw8w-xrJD/',
        readAt,
      },
    ],
    hasPartnershipNotice: false,
    notMeasured: {},
    ...overrides,
  }
}
