import { ID } from '@domain/base'
import type { InstagramAnswer } from '@domain/competitor-analysis/enterprise/entities/instagram-answer'

export type InstagramAnswerKey = {
  collectionId: ID
  questionId: string
}

export abstract class InstagramAnswerRepository {
  abstract find(key: InstagramAnswerKey): Promise<InstagramAnswer | null>
  abstract list(collectionId: ID): Promise<InstagramAnswer[]>
  abstract save(answer: InstagramAnswer): Promise<void>
}
