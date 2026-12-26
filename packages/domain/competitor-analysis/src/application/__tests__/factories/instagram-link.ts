import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramFormat,
  InstagramLink,
  InstagramLinkOrigin,
  InstagramOpenedVideo,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

const CODE_LENGTH = 11

export function makeInstagramLink(overrides: Partial<InstagramLink> = {}): InstagramLink {
  return {
    collectionId: createID(),
    origin: InstagramLinkOrigin.HASHTAG,
    source: some.string(),
    code: some.string().slice(0, CODE_LENGTH),
    position: 1,
    format: InstagramFormat.VIDEO,
    videoTabViews: null,
    videoTabViewsReason: null,
    readAt: new Date('2026-12-26T15:33:38-03:00'),
    openedVideo: null,
    ...overrides,
  }
}

export function makeInstagramOpenedVideo(
  overrides: Partial<InstagramOpenedVideo> = {},
): InstagramOpenedVideo {
  return {
    author: some.string(),
    publishedAtText: '2 d',
    language: InstagramLanguage.ENGLISH,
    likesText: '54,3 mil',
    commentsText: '8.115',
    matchesTopic: true,
    reason: some.string(),
    caption: some.string(),
    likesReadAt: new Date('2026-12-26T15:33:38-03:00'),
    commentsReadAt: new Date('2026-12-26T15:33:38-03:00'),
    ...overrides,
  }
}
