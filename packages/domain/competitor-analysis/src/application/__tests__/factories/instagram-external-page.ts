import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramExternalExcerptKind,
  InstagramExternalFact,
  InstagramExternalMarket,
  InstagramExternalPage,
  InstagramExternalPageKind,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

export function makeInstagramExternalFact(
  overrides: Partial<InstagramExternalFact> = {},
): InstagramExternalFact {
  return {
    id: some.string(),
    statement: some.string(),
    excerpt: some.string(),
    excerptKind: InstagramExternalExcerptKind.QUOTE,
    figure: some.string(),
    sample: some.string(),
    publishedAt: '2026-11-03',
    market: InstagramExternalMarket.ABROAD,
    isSelfDeclared: false,
    questionIds: ['1.2'],
    brand: null,
    subject: null,
    subjectMentions: null,
    ...overrides,
  }
}

export function makeInstagramExternalPage(
  overrides: Partial<InstagramExternalPage> = {},
): InstagramExternalPage {
  return {
    collectionId: createID(),
    url: `https://example.com/${some.string()}`,
    readAt: new Date('2026-12-26T16:10:00-03:00'),
    kind: InstagramExternalPageKind.STUDY,
    publisher: some.string(),
    unavailableReason: null,
    facts: [makeInstagramExternalFact()],
    notMeasured: {},
    ...overrides,
  }
}
