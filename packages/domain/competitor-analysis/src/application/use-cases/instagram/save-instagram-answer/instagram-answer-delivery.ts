import type { InstagramAnswer } from '@domain/competitor-analysis/enterprise/entities/instagram-answer'

export type InstagramAnswerDelivery = Omit<
  InstagramAnswer,
  'collectionId' | 'questionId' | 'updatedAt'
>
