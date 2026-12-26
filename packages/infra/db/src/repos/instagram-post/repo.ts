import type { Database } from "better-sqlite3";
import { ID } from "@domain/base";
import {
  InstagramPostKey,
  InstagramPostRepository,
  InstagramPostState,
} from "@domain/competitor-analysis";
import {
  InstagramPostMapper,
  InstagramPostRecord,
  InstagramPostTopicMapper,
  InstagramPostTopicRecord,
} from "@infra/db/repos/instagram-post/mapper";

const POST_COLUMNS = `
  collection_id AS collectionId, code, link, account, published_at AS publishedAt,
  published_at_source AS publishedAtSource, format, language, read_at AS readAt,
  unavailable_since AS unavailableSince, data, not_measured AS notMeasured
`;

const TOPIC_COLUMNS = `
  collection_id AS collectionId, code, topic, confirmed, reason, origin, source
`;

const UPSERT_POST = `
  INSERT INTO instagram_posts
    (collection_id, code, link, account, published_at, published_at_source, format, language,
     read_at, unavailable_since, data, not_measured)
  VALUES (@collectionId, @code, @link, @account, @publishedAt, @publishedAtSource, @format,
          @language, @readAt, @unavailableSince, @data, @notMeasured)
  ON CONFLICT (collection_id, code) DO UPDATE SET
    link = excluded.link, account = excluded.account, published_at = excluded.published_at,
    published_at_source = excluded.published_at_source, format = excluded.format,
    language = excluded.language, read_at = excluded.read_at,
    unavailable_since = excluded.unavailable_since, data = excluded.data,
    not_measured = excluded.not_measured
`;

const DELETE_TOPICS = `
  DELETE FROM instagram_post_topics WHERE collection_id = ? AND code = ?
`;

const INSERT_TOPIC = `
  INSERT INTO instagram_post_topics
    (collection_id, code, topic, confirmed, reason, origin, source)
  VALUES (@collectionId, @code, @topic, @confirmed, @reason, @origin, @source)
`;

export class SqliteInstagramPostRepository extends InstagramPostRepository {
  constructor(private readonly database: Database) {
    super();
  }

  async findPost(key: InstagramPostKey): Promise<InstagramPostState | null> {
    const collectionId = key.collectionId.toValue();
    const record = this.database
      .prepare(
        `SELECT ${POST_COLUMNS} FROM instagram_posts WHERE collection_id = ? AND code = ?`,
      )
      .get(collectionId, key.code) as InstagramPostRecord | undefined;

    if (!record) {
      return null;
    }

    const topicRecords = this.database
      .prepare(
        `SELECT ${TOPIC_COLUMNS} FROM instagram_post_topics
         WHERE collection_id = ? AND code = ? ORDER BY rowid`,
      )
      .all(collectionId, key.code) as InstagramPostTopicRecord[];

    return this.toState(record, topicRecords);
  }

  async listPosts(collectionId: ID): Promise<InstagramPostState[]> {
    const records = this.database
      .prepare(
        `SELECT ${POST_COLUMNS} FROM instagram_posts WHERE collection_id = ? ORDER BY rowid`,
      )
      .all(collectionId.toValue()) as InstagramPostRecord[];
    const topicRecords = this.database
      .prepare(
        `SELECT ${TOPIC_COLUMNS} FROM instagram_post_topics WHERE collection_id = ?
         ORDER BY rowid`,
      )
      .all(collectionId.toValue()) as InstagramPostTopicRecord[];

    return records.map((record) =>
      this.toState(
        record,
        topicRecords.filter((topic) => topic.code === record.code),
      ),
    );
  }

  async savePost({ post, topics }: InstagramPostState): Promise<void> {
    const save = this.database.transaction(() => {
      this.database
        .prepare(UPSERT_POST)
        .run(InstagramPostMapper.toPersistence(post));
      this.database
        .prepare(DELETE_TOPICS)
        .run(post.collectionId.toValue(), post.code);

      const insertTopic = this.database.prepare(INSERT_TOPIC);

      topics.forEach((topic) =>
        insertTopic.run(InstagramPostTopicMapper.toPersistence(topic)),
      );
    });

    save.immediate();
  }

  private toState(
    record: InstagramPostRecord,
    topicRecords: InstagramPostTopicRecord[],
  ): InstagramPostState {
    return {
      post: InstagramPostMapper.toDomain(record),
      topics: topicRecords.map((topic) =>
        InstagramPostTopicMapper.toDomain(topic),
      ),
    };
  }
}
