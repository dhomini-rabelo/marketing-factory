import type { Database } from 'better-sqlite3'
import { ID } from '@domain/base'
import {
  InstagramCollection,
  InstagramHashtag,
  InstagramLink,
  InstagramProfile,
  InstagramSession,
  InstagramSessionKey,
  InstagramSessionPage,
  InstagramSessionRepository,
  InstagramSessionState,
} from '@domain/competitor-analysis'
import {
  InstagramHashtagMapper,
  InstagramHashtagRecord,
  InstagramLinkMapper,
  InstagramLinkRecord,
  InstagramProfileMapper,
  InstagramProfileRecord,
  InstagramSessionMapper,
  InstagramSessionPageMapper,
  InstagramSessionPageRecord,
  InstagramSessionRecord,
} from '@infra/db/repos/instagram-session/mapper'

const SESSION_COLUMNS = `
  collection_id AS collectionId, step, number, read_at AS readAt,
  latest_read_at AS latestReadAt, notice, missing, not_measured AS notMeasured,
  record_count AS recordCount
`

const PAGE_COLUMNS = `
  collection_id AS collectionId, step, session_number AS sessionNumber,
  page_number AS number, url, place
`

const PROFILE_COLUMNS = `
  collection_id AS collectionId, handle, competitor_id AS competitorId,
  confirmation_evidence AS confirmationEvidence, language, followers,
  followers_read_at AS followersReadAt, followers_source AS followersSource,
  not_measured AS notMeasured
`

const HASHTAG_COLUMNS = `
  collection_id AS collectionId, tag, topic, language, status, reason
`

const LINK_COLUMNS = `
  collection_id AS collectionId, origin, source, code, position, format,
  video_tab_views AS videoTabViews, video_tab_views_reason AS videoTabViewsReason,
  read_at AS readAt, opened_video AS openedVideo
`

const UPDATE_COLLECTION = `
  UPDATE instagram_collections SET step_one_started_at = @stepOneStartedAt WHERE id = @id
`

const UPSERT_SESSION = `
  INSERT INTO instagram_sessions
    (collection_id, step, number, read_at, latest_read_at, notice, missing, not_measured,
     record_count)
  VALUES (@collectionId, @step, @number, @readAt, @latestReadAt, @notice, @missing,
          @notMeasured, @recordCount)
  ON CONFLICT (collection_id, step, number) DO UPDATE SET
    read_at = excluded.read_at, latest_read_at = excluded.latest_read_at,
    notice = excluded.notice, missing = excluded.missing,
    not_measured = excluded.not_measured, record_count = excluded.record_count
`

const UPSERT_PAGE = `
  INSERT INTO instagram_session_pages
    (collection_id, step, session_number, page_number, url, place)
  VALUES (@collectionId, @step, @sessionNumber, @number, @url, @place)
  ON CONFLICT (collection_id, step, session_number, page_number) DO UPDATE SET
    url = excluded.url, place = excluded.place
`

const UPSERT_PROFILE = `
  INSERT INTO instagram_profiles
    (collection_id, handle, competitor_id, confirmation_evidence, language, followers,
     followers_read_at, followers_source, not_measured)
  VALUES (@collectionId, @handle, @competitorId, @confirmationEvidence, @language, @followers,
          @followersReadAt, @followersSource, @notMeasured)
  ON CONFLICT (collection_id, handle) DO UPDATE SET
    competitor_id = excluded.competitor_id,
    confirmation_evidence = excluded.confirmation_evidence, language = excluded.language,
    followers = excluded.followers, followers_read_at = excluded.followers_read_at,
    followers_source = excluded.followers_source, not_measured = excluded.not_measured
`

const UPSERT_HASHTAG = `
  INSERT INTO instagram_hashtags (collection_id, tag, topic, language, status, reason)
  VALUES (@collectionId, @tag, @topic, @language, @status, @reason)
  ON CONFLICT (collection_id, tag) DO UPDATE SET
    topic = excluded.topic, language = excluded.language, status = excluded.status,
    reason = excluded.reason
`

const UPSERT_LINK = `
  INSERT INTO instagram_links
    (collection_id, origin, source, code, position, format, video_tab_views,
     video_tab_views_reason, read_at, opened_video)
  VALUES (@collectionId, @origin, @source, @code, @position, @format, @videoTabViews,
          @videoTabViewsReason, @readAt, @openedVideo)
  ON CONFLICT (collection_id, origin, source, code) DO UPDATE SET
    position = excluded.position, format = excluded.format,
    video_tab_views = excluded.video_tab_views,
    video_tab_views_reason = excluded.video_tab_views_reason, read_at = excluded.read_at,
    opened_video = excluded.opened_video
`

export class SqliteInstagramSessionRepository extends InstagramSessionRepository {
  constructor(private readonly database: Database) {
    super()
  }

  async findSession(key: InstagramSessionKey): Promise<InstagramSession | null> {
    const record = this.database
      .prepare(
        `SELECT ${SESSION_COLUMNS} FROM instagram_sessions
         WHERE collection_id = ? AND step = ? AND number = ?`,
      )
      .get(key.collectionId.toValue(), key.step, key.number) as InstagramSessionRecord | undefined

    return record ? InstagramSessionMapper.toDomain(record) : null
  }

  async listSessions(collectionId: ID): Promise<InstagramSession[]> {
    const records = this.database
      .prepare(
        `SELECT ${SESSION_COLUMNS} FROM instagram_sessions WHERE collection_id = ?
         ORDER BY step, number`,
      )
      .all(collectionId.toValue()) as InstagramSessionRecord[]

    return records.map((record) => InstagramSessionMapper.toDomain(record))
  }

  async listPages(collectionId: ID): Promise<InstagramSessionPage[]> {
    const records = this.database
      .prepare(
        `SELECT ${PAGE_COLUMNS} FROM instagram_session_pages WHERE collection_id = ?
         ORDER BY step, session_number, page_number`,
      )
      .all(collectionId.toValue()) as InstagramSessionPageRecord[]

    return records.map((record) => InstagramSessionPageMapper.toDomain(record))
  }

  async listProfiles(collectionId: ID): Promise<InstagramProfile[]> {
    const records = this.database
      .prepare(
        `SELECT ${PROFILE_COLUMNS} FROM instagram_profiles WHERE collection_id = ?
         ORDER BY rowid`,
      )
      .all(collectionId.toValue()) as InstagramProfileRecord[]

    return records.map((record) => InstagramProfileMapper.toDomain(record))
  }

  async listHashtags(collectionId: ID): Promise<InstagramHashtag[]> {
    const records = this.database
      .prepare(
        `SELECT ${HASHTAG_COLUMNS} FROM instagram_hashtags WHERE collection_id = ?
         ORDER BY rowid`,
      )
      .all(collectionId.toValue()) as InstagramHashtagRecord[]

    return records.map((record) => InstagramHashtagMapper.toDomain(record))
  }

  async listLinks(collectionId: ID): Promise<InstagramLink[]> {
    const records = this.database
      .prepare(`SELECT ${LINK_COLUMNS} FROM instagram_links WHERE collection_id = ? ORDER BY rowid`)
      .all(collectionId.toValue()) as InstagramLinkRecord[]

    return records.map((record) => InstagramLinkMapper.toDomain(record))
  }

  async saveSession(state: InstagramSessionState): Promise<void> {
    const save = this.database.transaction(() => {
      this.updateCollection(state.collection)
      this.database.prepare(UPSERT_SESSION).run(InstagramSessionMapper.toPersistence(state.session))
      this.upsertRows(
        UPSERT_PAGE,
        state.pages.map((page) => InstagramSessionPageMapper.toPersistence(page)),
      )
      this.upsertRows(
        UPSERT_PROFILE,
        state.profiles.map((profile) => InstagramProfileMapper.toPersistence(profile)),
      )
      this.upsertRows(
        UPSERT_HASHTAG,
        state.hashtags.map((hashtag) => InstagramHashtagMapper.toPersistence(hashtag)),
      )
      this.upsertRows(
        UPSERT_LINK,
        state.links.map((link) => InstagramLinkMapper.toPersistence(link)),
      )
    })

    save.immediate()
  }

  private updateCollection(collection: InstagramCollection): void {
    this.database.prepare(UPDATE_COLLECTION).run({
      id: collection.id.toValue(),
      stepOneStartedAt: collection.props.stepOneStartedAt?.toISOString() ?? null,
    })
  }

  private upsertRows(statement: string, rows: object[]): void {
    const upsert = this.database.prepare(statement)

    rows.forEach((row) => upsert.run(row))
  }
}
