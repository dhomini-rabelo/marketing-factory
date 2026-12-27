import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramComment,
  InstagramCommentKind,
  InstagramCommentReading,
} from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

const CODE_LENGTH = 11

export function makeInstagramComment(
  overrides: Partial<InstagramComment> = {},
): InstagramComment {
  return {
    number: 1,
    text: some.string(),
    kind: InstagramCommentKind.QUESTION,
    subject: some.string(),
    toolMentioned: some.string(),
    ...overrides,
  }
}

export function makeInstagramCommentReading(
  overrides: Partial<InstagramCommentReading> = {},
): InstagramCommentReading {
  return {
    collectionId: createID(),
    code: some.string().slice(0, CODE_LENGTH),
    readAt: new Date('2026-12-26T16:10:00-03:00'),
    comments: [makeInstagramComment()],
    notMeasured: {},
    ...overrides,
  }
}
