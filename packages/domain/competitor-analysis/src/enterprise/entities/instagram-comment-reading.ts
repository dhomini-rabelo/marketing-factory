import { ID } from '@domain/base'

export enum InstagramCommentKind {
  QUESTION = 'question',
  USAGE = 'usage',
  OBJECTION = 'objection',
  PRAISE = 'praise',
  JOKE_REACTION = 'joke-reaction',
  SPAM = 'spam',
}

export interface InstagramComment {
  number: number
  text: string
  kind: InstagramCommentKind
  subject: string | null
  toolMentioned: string | null
}

export interface InstagramCommentReading {
  collectionId: ID
  code: string
  readAt: Date
  comments: InstagramComment[] | null
  notMeasured: Record<string, string>
}
