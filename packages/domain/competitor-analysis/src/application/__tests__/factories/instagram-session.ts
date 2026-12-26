import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramPlace,
  InstagramSession,
  InstagramSessionPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'

export function makeInstagramSession(overrides: Partial<InstagramSession> = {}): InstagramSession {
  return {
    collectionId: createID(),
    step: 1,
    number: 1,
    readAt: new Date('2026-12-26T15:33:38-03:00'),
    latestReadAt: new Date('2026-12-26T15:33:38-03:00'),
    notice: null,
    missing: [],
    notMeasured: [],
    recordCount: 0,
    ...overrides,
  }
}

export function makeInstagramSessionPage(
  overrides: Partial<InstagramSessionPage> = {},
): InstagramSessionPage {
  return {
    collectionId: createID(),
    step: 1,
    sessionNumber: 1,
    number: 1,
    url: `https://www.instagram.com/explore/tags/${some.string()}/`,
    place: InstagramPlace.INSTAGRAM,
    ...overrides,
  }
}
