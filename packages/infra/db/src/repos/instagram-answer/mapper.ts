import { createID } from '@domain/base'
import {
  InstagramAnswer,
  InstagramAnswerState,
  InstagramCertaintyLevel,
  InstagramExternalMarket,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type InstagramAnswerRecord = {
  collectionId: string
  questionId: string
  state: string
  updatedAt: string
  data: string
}

type StoredAnswerData = Omit<
  InstagramAnswer,
  'collectionId' | 'questionId' | 'state' | 'updatedAt'
>

export class InstagramAnswerMapper {
  static toDomain(record: InstagramAnswerRecord): InstagramAnswer {
    const data = JSON.parse(record.data) as StoredAnswerData

    return {
      ...data,
      collectionId: createID(record.collectionId),
      questionId: record.questionId,
      updatedAt: new Date(record.updatedAt),
      state: toEnumMember(InstagramAnswerState, record.state),
      answers: data.answers.map((answer) => ({
        ...answer,
        market: toEnumMember(InstagramExternalMarket, answer.market),
      })),
      certainty:
        data.certainty === null
          ? null
          : {
              ...data.certainty,
              level: toEnumMember(InstagramCertaintyLevel, data.certainty.level),
            },
    }
  }

  static toPersistence(answer: InstagramAnswer): InstagramAnswerRecord {
    const { collectionId, questionId, state, updatedAt, ...data } = answer

    return {
      collectionId: collectionId.toValue(),
      questionId,
      state,
      updatedAt: updatedAt.toISOString(),
      data: JSON.stringify(data),
    }
  }
}
