import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import type { InstagramSummary } from '@domain/competitor-analysis/enterprise/entities/instagram-summary'

export function makeInstagramSummary(overrides: Partial<InstagramSummary> = {}): InstagramSummary {
  return {
    collectionId: createID(),
    updatedAt: new Date('2026-12-27T10:00:00.000Z'),
    title: some.string(),
    paragraph: some.string(),
    questionIds: ['1.1'],
    findings: [{ title: some.string(), detail: null, postCodes: [some.string()], counts: [] }],
    ...overrides,
  }
}
