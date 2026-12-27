import {
  openDatabase,
  SqliteCalendarPostRepository,
  SqliteChannelAnalysisRepository,
  SqliteCompetitorRepository,
  SqliteDocumentRepository,
  SqliteInstagramAnswerRepository,
  SqliteInstagramCollectionRepository,
  SqliteInstagramCommentReadingRepository,
  SqliteInstagramCreatorRepository,
  SqliteInstagramExternalPageRepository,
  SqliteInstagramPostRepository,
  SqliteInstagramSessionRepository,
  SqliteInstagramSummaryRepository,
  SqliteLinkedinAnalysisRepository,
  SqliteLinkedinCompetitorRepository,
  SqlitePostImageRepository,
  SqliteProjectRepository,
  SqliteSearchSnapshotRepository,
  SqliteSeoRoundRepository,
} from '@infra/db'
import { readEnv } from '@infra/http/config/env'

export const database = openDatabase(readEnv().databasePath)
export const projectRepository = new SqliteProjectRepository(database)
export const documentRepository = new SqliteDocumentRepository(database)
export const calendarPostRepository = new SqliteCalendarPostRepository(database)
export const postImageRepository = new SqlitePostImageRepository(database)
export const channelAnalysisRepository = new SqliteChannelAnalysisRepository(database)
export const competitorRepository = new SqliteCompetitorRepository(database)
export const seoRoundRepository = new SqliteSeoRoundRepository(database)
export const linkedinCompetitorRepository = new SqliteLinkedinCompetitorRepository(database)
export const linkedinAnalysisRepository = new SqliteLinkedinAnalysisRepository(database)
export const instagramAnswerRepository = new SqliteInstagramAnswerRepository(database)
export const instagramCollectionRepository = new SqliteInstagramCollectionRepository(database)
export const instagramCommentReadingRepository = new SqliteInstagramCommentReadingRepository(
  database,
)
export const instagramCreatorRepository = new SqliteInstagramCreatorRepository(database)
export const instagramExternalPageRepository = new SqliteInstagramExternalPageRepository(database)
export const instagramPostRepository = new SqliteInstagramPostRepository(database)
export const instagramSessionRepository = new SqliteInstagramSessionRepository(database)
export const instagramSummaryRepository = new SqliteInstagramSummaryRepository(database)
export const searchSnapshotRepository = new SqliteSearchSnapshotRepository(database)
