import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramAnswer,
  InstagramAnswerState,
  InstagramCertaintyLevel,
  InstagramSources,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import { InstagramExternalMarket } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

export function makeInstagramSources(overrides: Partial<InstagramSources> = {}): InstagramSources {
  return { posts: [], facts: [], creators: [], profiles: [], comments: [], ...overrides }
}

export function makeInstagramAnswer(overrides: Partial<InstagramAnswer> = {}): InstagramAnswer {
  return {
    collectionId: createID(),
    questionId: '1.2',
    updatedAt: new Date('2026-12-27T10:00:00.000Z'),
    state: InstagramAnswerState.ANSWERED,
    answers: [{ market: InstagramExternalMarket.BOTH, text: some.string() }],
    shortAnswer: null,
    certainty: { level: InstagramCertaintyLevel.LOW, reason: some.string() },
    sources: makeInstagramSources({ posts: [some.string()] }),
    counts: [],
    patterns: [],
    visuals: [],
    unanswered: [],
    ...overrides,
  }
}
