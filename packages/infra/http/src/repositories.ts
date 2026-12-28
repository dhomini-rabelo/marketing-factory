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
  SqliteMarketResearchRepository,
  SqlitePostImageRepository,
  SqliteProjectRepository,
  SqliteResearchMaterialRepository,
  SqliteSearchSnapshotRepository,
  SqliteSeoRoundRepository,
  SqliteTiktokRoundRepository,
  SqliteXRoundRepository,
  SqliteYoutubeCollectionRepository,
  SqliteYoutubeResearchRepository,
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
export const tiktokRoundRepository = new SqliteTiktokRoundRepository(database)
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
export const researchMaterialRepository = new SqliteResearchMaterialRepository(database)
export const searchSnapshotRepository = new SqliteSearchSnapshotRepository(database)
export const marketResearchRepository = new SqliteMarketResearchRepository(database)
export const youtubeCollectionRepository = new SqliteYoutubeCollectionRepository(database)
export const youtubeResearchRepository = new SqliteYoutubeResearchRepository(database)
export const xRoundRepository = new SqliteXRoundRepository(database)
