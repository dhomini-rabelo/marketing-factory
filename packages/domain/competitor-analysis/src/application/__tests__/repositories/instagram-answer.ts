import { ID } from '@domain/base'
import {
  InstagramAnswerKey,
  InstagramAnswerRepository,
} from '@domain/competitor-analysis/application/repositories/instagram-answer'
import type { InstagramAnswer } from '@domain/competitor-analysis/enterprise/entities/instagram-answer'

export class InMemoryInstagramAnswerRepository extends InstagramAnswerRepository {
  public answers: InstagramAnswer[] = []

  async find(key: InstagramAnswerKey): Promise<InstagramAnswer | null> {
    const answers = await this.list(key.collectionId)

    return answers.find((answer) => answer.questionId === key.questionId) ?? null
  }

  async list(collectionId: ID): Promise<InstagramAnswer[]> {
    return this.answers.filter((answer) => answer.collectionId.isEqual(collectionId))
  }

  async save(answer: InstagramAnswer): Promise<void> {
    const stored = await this.find(answer)

    this.answers =
      stored === null
        ? [...this.answers, answer]
        : this.answers.map((other) => (other === stored ? answer : other))
  }
}
