import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import {
  InstagramAnswer,
  InstagramAnswerKey,
  InstagramAnswerRepository,
} from '@domain/competitor-analysis'
import {
  InstagramAnswerMapper,
  InstagramAnswerRecord,
} from '@infra/db/repos/instagram-answer/mapper'

const ANSWER_COLUMNS = `
  collection_id AS collectionId, question_id AS questionId, state, updated_at AS updatedAt, data
`

const UPSERT_ANSWER = `
  INSERT INTO instagram_answers (collection_id, question_id, state, updated_at, data)
  VALUES (@collectionId, @questionId, @state, @updatedAt, @data)
  ON CONFLICT (collection_id, question_id) DO UPDATE SET
    state = excluded.state, updated_at = excluded.updated_at, data = excluded.data
`

export class SqliteInstagramAnswerRepository extends InstagramAnswerRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async find(key: InstagramAnswerKey): Promise<InstagramAnswer | null> {
    const record = this.database
      .prepare(
        `SELECT ${ANSWER_COLUMNS} FROM instagram_answers WHERE collection_id = ? AND question_id = ?`,
      )
      .get(key.collectionId.toValue(), key.questionId) as InstagramAnswerRecord | undefined

    return record ? InstagramAnswerMapper.toDomain(record) : null
  }

  async list(collectionId: ID): Promise<InstagramAnswer[]> {
    const records = this.database
      .prepare(
        `SELECT ${ANSWER_COLUMNS} FROM instagram_answers WHERE collection_id = ? ORDER BY rowid`,
      )
      .all(collectionId.toValue()) as InstagramAnswerRecord[]

    return records.map((record) => InstagramAnswerMapper.toDomain(record))
  }

  async save(answer: InstagramAnswer): Promise<void> {
    this.database.prepare(UPSERT_ANSWER).run(InstagramAnswerMapper.toPersistence(answer))
  }
}
